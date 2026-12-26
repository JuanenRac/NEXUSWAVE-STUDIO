// NEXUSWAVE-STUDIO - browser test: the silence switch is off until switched on, the emission log shows what is on air and the
// hours of the history are changed, against the server with its simulated chain and automation.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
const slow = { timeout: 25_000 };

let stack: Stack;
test.beforeAll(async ({ browser }) => {
  stack = await startStack();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("the silence switch starts off, the log records and the history hours are changed", async ({ page }) => {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();

  await openArea(page, "emission");
  const silence = page.getByRole("region", { name: "Silence switch", exact: true });
  const box = silence.getByRole("checkbox", { name: "Switch to the reserve source on silence" });
  await expect(box).not.toBeChecked(slow);
  await box.check();
  await silence.getByRole("button", { name: "Save", exact: true }).click();
  await expect(silence.getByText("Saved.")).toBeVisible(slow);
  const log = page.getByRole("region", { name: "Emission log", exact: true }).first();
  // The periods are shown as cards; the table of them is folded underneath.
  await expect(page.getByTestId("simulated-mark")).toBeVisible(slow);
  await expect(log.getByText("Table", { exact: true })).toBeVisible(slow);
  await log.getByText("Table", { exact: true }).click();
  await expect(log.getByRole("cell", { name: "On air" })).toBeVisible();
  const download = page.waitForEvent("download");
  await log.getByRole("button", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toBe("emission-log.csv");

  await openArea(page, "system");
  const storage = page.getByRole("region", { name: "History storage", exact: true });
  await expect(storage.getByTestId("retention-current")).toHaveText("24 h", slow);
  await storage.getByRole("button", { name: "48 h" }).click();
  await expect(storage.getByTestId("retention-current")).toHaveText("48 h", slow);
});
