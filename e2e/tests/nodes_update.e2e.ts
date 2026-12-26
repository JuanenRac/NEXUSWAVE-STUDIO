// NEXUSWAVE-STUDIO - browser tests: Debian packages and node firmware against the simulation of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

let stack: Stack;
test.beforeAll(async () => {
  stack = await startStack({ NEXUSWAVE_NODE_FIRMWARE_SIMULATE: "1" });
});
test.afterAll(async () => {
  await stack?.stop();
});

test("upgrading the listed packages, and a send that asks for the certificate of the node", async ({ page }) => {
  const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await page.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const signIn = page.locator("form", { has: page.locator('input[name="name"]') });
  await signIn.getByLabel("Name").fill("boss");
  await signIn.getByLabel("Password").fill(PASSWORD);
  await signIn.getByRole("button", { name: "Sign in" }).click();

  await openArea(page, "updates");
  await page.locator("section", { has: page.getByRole("heading", { name: "Updates", exact: true }) }).getByRole("button", { name: "Show" }).first().click();
  const slow = { timeout: 15_000 };
  const packages = page.getByTestId("system-packages");
  await packages.getByRole("button", { name: "Look for packages" }).click();
  await expect(packages.getByText("openssl: 3.0.1-1 → 3.0.2-1")).toBeVisible(slow);
  await packages.locator('input[name="systemConfirm"]').fill("system");
  await packages.getByRole("button", { name: "Upgrade these packages" }).click();
  await expect(packages.getByRole("status")).toHaveText("The packages were upgraded.", slow);

  const firmware = page.getByTestId("node-firmware");
  await expect(firmware.getByText("Verified image: nexuswave-node-rds 0.0.2", { exact: false })).toBeVisible();
  await firmware.locator('input[name="nodeId"]').fill("rds-1");
  await firmware.locator('input[name="nodeConfirm"]').fill("rds-1");
  await firmware.locator('input[name="host"]').fill("192.168.1.9");
  await firmware.locator('input[name="fingerprint"]').fill("ab".repeat(32));
  await firmware.locator('textarea[name="certificate"]').fill("not a certificate");
  await firmware.locator('input[name="nodePassword"]').fill("panel-word");
  await firmware.getByRole("button", { name: "Send to the node" }).click();
  await expect(firmware.getByRole("alert")).toHaveText("That is not the certificate with that SHA-256.");
  await expect(firmware.locator('input[name="nodePassword"]')).toHaveValue("");
});
