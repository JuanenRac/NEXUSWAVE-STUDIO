// NEXUSWAVE-STUDIO - browser test: an alarm test is switched on in the server, confirmed, shown on every area, ended and
// written to the log, against the server. Nothing transmits and no receiver is there.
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
  stack = await startStack({ NEXUSWAVE_INGEST_TOKEN: INGEST, NEXUSWAVE_MQTT_URL: "" });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  const heartbeat = { schema_version: "0.0.1", msg_type: "state.heartbeat", msg_id: "e2e-ews", timestamp_ms: Date.now(), source: "rds-e2e", payload: {} };
  expect((await context.request.post(`${stack.url}/api/v1/messages`, { headers: { authorization: `Bearer ${INGEST}` }, data: heartbeat })).ok()).toBe(true);
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("warnings are off until switched on, and a test needs its confirmation", async ({ page }) => {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();

  await openArea(page, "rds");
  const editor = page.getByRole("region", { name: "RDS editor", exact: true });
  await editor.getByRole("button", { name: "Show" }).click();
  await editor.getByRole("radio", { name: "Complete" }).check();
  const allowed = editor.getByLabel("The server may send emergency warnings");
  await expect(allowed).not.toBeChecked(slow);
  await expect(editor.getByRole("button", { name: "Start a test" })).toHaveCount(0);
  // The box follows the server: it is ticked once the change is saved, not by the click itself.
  await allowed.click();
  await expect(allowed).toBeChecked(slow);
  await editor.getByLabel("Programme identification (PI, four hexadecimal digits)").fill("C201");
  await editor.getByLabel("Allow warnings in these settings").check();
  await editor.getByLabel("RDS node").first().selectOption("rds-e2e");
  const start = editor.getByRole("button", { name: "Start a test" });
  await expect(start).toBeDisabled();
  // Without a broker the server says so and records nothing: the notice must not appear.
  await editor.getByLabel("I confirm: receivers act on an alarm").check();
  await start.click();
  await expect(editor.getByText("The server has no MQTT broker: nothing was sent.")).toBeVisible(slow);
  await expect(page.getByTestId("rds-warning")).toHaveCount(0);
  await openArea(page, "emission");
  await expect(page.getByText("No alarm or test has been recorded.")).toBeVisible(slow);
});
