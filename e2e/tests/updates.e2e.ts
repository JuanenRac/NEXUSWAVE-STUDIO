// NEXUSWAVE-STUDIO - browser tests: updating against the simulated machine of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

let stack: Stack;
test.beforeAll(async () => {
  stack = await startStack();
});
test.afterAll(async () => {
  await stack?.stop();
});

test("checking, installing and going back, with the confirmations", async ({ page }) => {
  const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await page.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  page.on("dialog", (dialog) => void dialog.accept());
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const signIn = page.locator("form", { has: page.locator('input[name="name"]') });
  await signIn.getByLabel("Name").fill("boss");
  await signIn.getByLabel("Password").fill(PASSWORD);
  await signIn.getByRole("button", { name: "Sign in" }).click();

  await openArea(page, "updates");
  const updates = page.locator("section", { has: page.getByRole("heading", { name: "Updates", exact: true }) });
  await updates.getByRole("button", { name: "Show" }).click();
  await expect(updates.getByText("Simulated machine: nothing real is changed.")).toBeVisible();
  // A signed in administrator is not asked for the token.
  await expect(updates.getByLabel("Administrator token")).toHaveCount(0);
  // The page asks for the state of a job every few seconds.
  const slow = { timeout: 15_000 };
  const studio = updates.locator("li", { hasText: "studio" });
  await expect(studio).toContainText("Installed: 0.0.1");
  await studio.getByRole("button", { name: "Check on GitHub" }).click();
  await expect(updates.getByText("Verified and ready: studio 0.0.1 → 0.0.2")).toBeVisible();
  await updates.locator('input[name="confirm"]').fill("server");
  await updates.getByRole("button", { name: "Install" }).click();
  await expect(updates.getByRole("alert")).toHaveText("The name typed does not match.");
  await updates.locator('input[name="confirm"]').fill("studio");
  await updates.getByRole("button", { name: "Install" }).click();
  await expect(updates.getByRole("status")).toContainText("Done.", slow);
  await expect(studio).toContainText("Installed: 0.0.2", slow);
  await studio.getByRole("button", { name: "Go back (0.0.1)" }).click();
  await expect(studio).toContainText("Installed: 0.0.1", slow);
});
