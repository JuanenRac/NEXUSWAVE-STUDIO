// NEXUSWAVE-STUDIO - browser tests: an alarm from end to end. Simulated readings go into NEXUSWAVE-MONITORING, which raises the
// alarm on the server; Studio shows it, a person acknowledges it, the readings recover and the history tells the whole of it.
// Needs a checkout of NEXUSWAVE-MONITORING (NEXUSWAVE_MONITORING_DIR, or next to this repository) and Python.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
const INGEST = randomBytes(24).toString("hex");
const slow = { timeout: 20_000 };
const monitoring = resolve(process.env.NEXUSWAVE_MONITORING_DIR || join(fileURLToPath(new URL("../..", import.meta.url)), "..", "NEXUSWAVE-MONITORING"));

let stack: Stack;
let folder: string;
let monitor: ChildProcess;
let readings: NodeJS.Timeout;
let level = -70;

test.beforeAll(async ({ browser }) => {
  stack = await startStack({ NEXUSWAVE_INGEST_TOKEN: INGEST });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  await context.close();
  folder = mkdtempSync(join(tmpdir(), "nexuswave-monitoring-"));
  const config = join(folder, "service.json");
  // No delays, so that the test does not wait for them.
  writeFileSync(config, JSON.stringify({
    limits: [{ code: "level_silence", metric: "level_dbfs", below: -50, severity: "critical" }],
    telemetry_lost_after_s: 600,
    resend_after_s: 2,
  }));
  monitor = spawn(process.platform === "win32" ? "python" : "python3",
    ["-m", "nexuswave_monitoring", "serve", "--server", stack.apiUrl, "--config", config, "--simulated"],
    { env: { ...process.env, PYTHONPATH: join(monitoring, "src"), NEXUSWAVE_INGEST_TOKEN: INGEST }, stdio: ["pipe", "ignore", "inherit"] });
  readings = setInterval(() => {
    monitor.stdin!.write(`${JSON.stringify({ payload: { node_id: "mpx-e2e", metrics: { level_dbfs: level } } })}\n`);
  }, 500);
});
test.afterAll(async () => {
  clearInterval(readings);
  if (monitor && monitor.exitCode === null) {
    const gone = new Promise((done) => monitor.once("exit", done));
    monitor.kill();
    await gone;
  }
  if (folder) rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  await stack?.stop();
});

test("an alarm of the monitoring service is shown, acknowledged, cleared and kept in the history", async ({ page }) => {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();

  await openArea(page, "alarms");
  const panel = page.getByRole("region", { name: "Alarms" });
  const alarm = panel.getByRole("listitem").filter({ hasText: "Silence on the audio" }).first();
  await expect(alarm).toContainText("Reading: level_dbfs -70", slow);
  await expect(page.getByTestId("simulated-mark")).toHaveCount(1);
  await alarm.getByRole("button", { name: "Acknowledge" }).click();
  await expect(alarm).toContainText("by boss", slow);

  level = -20;
  await expect(panel.getByText("No active alarm.")).toBeVisible(slow);
  await panel.getByText("Alarm history").click();
  const history = panel.locator("details li");
  await expect(history).toHaveCount(3, slow);
  await expect(history.nth(0)).toContainText("Cleared - active for");
  await expect(history.nth(1)).toContainText("Acknowledged by boss");
  await expect(history.nth(2)).toContainText("Raised");
});
