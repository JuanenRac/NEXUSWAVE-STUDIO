// NEXUSWAVE-STUDIO - browser test: the profiles of the RDS editor, and the live texts of a node turned on against the server.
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
  const heartbeat = { schema_version: "0.0.1", msg_type: "state.heartbeat", msg_id: "e2e-rds", timestamp_ms: Date.now(), source: "rds-e2e", payload: {} };
  expect((await context.request.post(`${stack.url}/api/v1/messages`, { headers: { authorization: `Bearer ${INGEST}` }, data: heartbeat })).ok()).toBe(true);
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("a profile shows more, and the live texts of a node are saved and previewed", async ({ page }) => {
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
  await expect(editor.getByRole("radio", { name: "Basic" })).toBeChecked();
  await expect(editor.getByLabel("How the name is shown")).toHaveCount(0);
  const rds2 = editor.getByRole("group", { name: "RDS2 additional carriers" });
  await editor.getByRole("radio", { name: "Complete" }).check();
  await expect(rds2).toHaveCount(0);
  await editor.getByRole("radio", { name: "RDS2" }).check();
  await expect(rds2).toBeVisible();
  await expect(rds2.getByRole("checkbox", { name: "66.5 kHz" })).toBeDisabled();
  await editor.getByRole("radio", { name: "Advanced" }).check();
  await expect(editor.getByLabel("How the name is shown")).toBeVisible();
  await editor.getByLabel("Programme identification (PI, four hexadecimal digits)").fill("E2C1");

  const live = editor.getByRole("region", { name: "Live texts of a node" });
  await live.getByLabel("RDS node").selectOption("rds-e2e");
  const on = live.getByRole("checkbox", { name: "Live texts on for this node" });
  await expect(on).not.toBeChecked(slow);
  await live.getByRole("button", { name: "Example: name, time, day" }).click();
  await live.getByLabel("Frequency on air (MHz), typed by you").fill("101.5");
  await on.check();
  await live.getByRole("button", { name: "Save on the node" }).click();
  await expect(live.getByText("Saved.")).toBeVisible(slow);
  await live.getByRole("group", { name: "Preview at date and time" }).getByLabel("Preview at date and time").fill("2026-12-24T09:05");
  await live.getByRole("button", { name: "Show", exact: true }).click();
  await expect(live.getByRole("status").filter({ hasText: "09:05" })).toBeVisible(slow);
  await page.screenshot({ path: "test-results/rds-live.png", fullPage: true });
});
