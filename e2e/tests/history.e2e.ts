// NEXUSWAVE-STUDIO - browser test: the history of the simulated chain of the server is drawn, marked as simulated.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
const slow = { timeout: 25_000 };

let stack: Stack;
test.beforeAll(async ({ browser }) => {
  stack = await startStack({ NEXUSWAVE_HISTORY_STEP_S: "1" });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("the readings of a node are charted over time and said once to be simulated", async ({ page }) => {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();

  await openArea(page, "history");
  const history = page.getByRole("region", { name: "History", exact: true });
  await history.getByTestId("history-node").selectOption("ip-mpx-sim", slow);
  const level = history.locator("figure", { hasText: "Audio chain: Level (dBFS)" });
  await expect(page.getByTestId("simulated-mark")).toBeVisible(slow);
  await expect(page.getByTestId("simulated-mark")).toHaveCount(1);
  await expect(level.locator(".nx-chart-line")).toHaveAttribute("d", /^M.+L/, slow);
  await history.getByTestId("history-span").selectOption("15min");
  await expect(level).toBeVisible(slow);
  const download = page.waitForEvent("download");
  await history.getByRole("button", { name: "Download CSV" }).click();
  expect((await download).suggestedFilename()).toBe("history-ip-mpx-sim.csv");
});
