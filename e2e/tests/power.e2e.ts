// NEXUSWAVE-STUDIO - browser test: the power timetable of a transmitter saved on the server, simulated, and what each profile shows.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
const INGEST = randomBytes(24).toString("hex");
const slow = { timeout: 25_000 };

let stack: Stack;
test.beforeAll(async ({ browser }) => {
  stack = await startStack({ NEXUSWAVE_INGEST_TOKEN: INGEST });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  const heartbeat = { schema_version: "0.0.1", msg_type: "state.heartbeat", msg_id: "e2e-power", timestamp_ms: Date.now(), source: "tx-e2e", payload: {} };
  expect((await context.request.post(`${stack.url}/api/v1/messages`, { headers: { authorization: `Bearer ${INGEST}` }, data: heartbeat })).ok()).toBe(true);
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("a power timetable is off until turned on, keeps under the maximum and asks for a level", async ({ page }) => {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();

  await openArea(page, "transmitter");
  const power = page.getByRole("region", { name: "Power timetable", exact: true });
  await power.getByLabel("Transmitter node").selectOption("tx-e2e");
  const on = power.getByRole("checkbox", { name: "Timetable on" });
  await expect(on).not.toBeChecked(slow);
  await expect(power.getByRole("radio", { name: "Basic" })).toBeChecked();
  await power.getByLabel("Maximum power (W)").fill("100");
  await power.getByLabel("Power outside the slots (W)").fill("150");
  await expect(power.getByRole("button", { name: "Save timetable" })).toBeDisabled();
  await power.getByLabel("Power outside the slots (W)").fill("10");
  const second = power.getByRole("group", { name: "Time slot 2" });
  await second.getByLabel("Power (W)").fill("40");
  await power.getByRole("group", { name: "Time slot 1" }).getByLabel("Power (W)").fill("80");
  await on.check();
  await power.getByRole("button", { name: "Save timetable" }).click();
  await expect(power.getByText("Saved.")).toBeVisible(slow);
  await expect(power.getByRole("group", { name: "Level asked now" })).toContainText(/(80|40) W/);
  await power.getByRole("radio", { name: "Complete" }).check();
  await expect(power.getByLabel("Ramp (seconds per change)")).toBeVisible();
  await page.screenshot({ path: "test-results/power.png", fullPage: true });
});

test("what the node reports is shown as simulated, holds the power and answers an order by hand; its silences are logged", async ({ page, request }) => {
  const post = async (msg_type: string, payload: Record<string, unknown>) => {
    const message = { schema_version: "0.0.1", msg_type, msg_id: `e2e-${msg_type}-${Date.now()}`, timestamp_ms: Date.now(), source: "tx-e2e", payload };
    expect((await request.post(`${stack.url}/api/v1/messages`, { headers: { authorization: `Bearer ${INGEST}` }, data: message })).status()).toBe(202);
  };
  const metrics = { forward_power_w: 0, power_setpoint_w: 30, power_max_w: 300, frequency_mhz: 98, swr: 1.2, interlock_open: 1, muted: 0, fault_active: 0 };
  await post("transmitter.status", { node_id: "tx-e2e", metrics, simulated: true });
  await post("node.alarm.event", { node_id: "tx-e2e", code: "sim_silence", severity: "warning", message: "Simulated: silence", active: true });

  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();

  await openArea(page, "transmitter");
  const node = page.getByRole("region", { name: "Transmitter node", exact: true });
  await node.getByLabel("Transmitter node").selectOption("tx-e2e");
  const readings = node.getByTestId("transmitter-readings");
  await expect(readings).toContainText("300 W", slow);
  await expect(readings).toContainText("98 MHz", slow);
  await expect(node.getByText("SIMULATED: these values", { exact: false })).toBeVisible();
  await expect(node.getByText("the interlock is open", { exact: false })).toBeVisible();
  // This server has no MQTT broker: nothing is sent and the screen says so.
  await node.getByLabel("Power (W)").fill("0");
  await node.getByLabel("I confirm this order").check();
  await node.getByRole("button", { name: "Send power" }).click();
  await expect(node.getByText("not connected to an MQTT broker", { exact: false })).toBeVisible(slow);
  await page.screenshot({ path: "test-results/transmitter.png", fullPage: true });

  await openArea(page, "emission");
  const silences = page.getByRole("region", { name: "Silence log", exact: true }).first();
  await expect(silences).toContainText("tx-e2e", slow);
  const record = silences.getByRole("checkbox", { name: "Record the silences the nodes report" });
  await expect(record).toBeChecked();
  // The box changes when the server has taken it.
  await record.click();
  await expect(silences.getByText("Recording is off", { exact: false })).toBeVisible(slow);
  await page.screenshot({ path: "test-results/silences.png", fullPage: true });
});
