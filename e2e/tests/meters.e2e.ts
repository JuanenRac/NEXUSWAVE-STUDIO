// NEXUSWAVE-STUDIO - browser test: the level meters of the simulated chain of the server move, say once that they are simulated and
// say there is no data when the server stops answering.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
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

test("the meters of each node move with the readings and say once that they are simulated", async ({ page }) => {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  await page.locator('input[name="name"]').fill("boss");
  await page.locator('form:has(input[name="name"]) input[name="password"]').fill(PASSWORD);
  await page.locator('form:has(input[name="name"]) button[type="submit"]').click();
  await openArea(page, "chain");
  const meters = page.getByRole("region", { name: "Audio chain" }).getByRole("group", { name: "Level meters: ip-mpx-sim" });
  await expect(page.getByTestId("simulated-mark")).toHaveText("Simulated data");
  await expect(page.getByTestId("simulated-mark")).toHaveCount(1);
  await expect(page.getByText("Simulated", { exact: true })).toHaveCount(0);
  await expect(meters).toHaveAttribute("data-state", "live");
  const left = meters.getByRole("meter", { name: "Input Left" });
  await expect(left).toHaveAttribute("aria-valuetext", /-\d+\.\d dBFS$/);
  await expect(meters.getByRole("meter", { name: "Pilot" })).toHaveAttribute("aria-valuetext", /%$/);
  const first = await left.getAttribute("aria-valuetext");
  await expect.poll(() => left.getAttribute("aria-valuetext"), { timeout: 10_000 }).not.toBe(first);
  // The bars are drawn on their own picture.
  await expect.poll(async () => (await meters.locator("canvas.ins-strip").boundingBox())?.height ?? 0).toBeGreaterThan(10);
  await page.route("**/api/v1/chain**", (route) => route.abort());
  await expect(meters).toHaveAttribute("data-state", "none", { timeout: 15_000 });
  await expect(meters.getByText("No new readings")).toBeVisible();
});
