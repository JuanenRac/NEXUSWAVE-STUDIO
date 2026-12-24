// NEXUSWAVE-STUDIO - browser tests: the simulated main and backup chain and the orders to a node, with no MQTT broker.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
// The server asks for 24 characters or more.
const INGEST = randomBytes(24).toString("hex");
// The page reads the server again every few seconds.
const slow = { timeout: 15_000 };

let stack: Stack;
test.beforeAll(async ({ browser }) => {
  stack = await startStack({ NEXUSWAVE_INGEST_TOKEN: INGEST });
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name: "boss", password: PASSWORD, role: "admin" } })).status()).toBe(201);
  const heartbeat = { schema_version: "0.0.1", msg_type: "state.heartbeat", msg_id: "e2e-1", timestamp_ms: Date.now(), source: "mpx-e2e", payload: {} };
  const reply = await context.request.post(`${stack.url}/api/v1/messages`, { headers: { authorization: `Bearer ${INGEST}` }, data: heartbeat });
  expect(reply.status()).toBe(202);
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

async function signIn(page: Page) {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();
}

test("a leg of the simulated chain is chosen by hand and returned to automatic", async ({ page }) => {
  await signIn(page);
  await openArea(page, "chain");
  const chain = page.getByRole("region", { name: "Main and backup chain" });
  await expect(chain.getByRole("heading", { name: "program-sim" })).toBeVisible(slow);
  await chain.getByRole("button", { name: "Use the backup leg" }).click();
  const manual = chain.getByRole("definition").filter({ hasText: /^Manual$/ });
  await expect(manual).toBeVisible(slow);
  await chain.getByRole("button", { name: "Return to automatic" }).click();
  await expect(manual).toHaveCount(0, slow);
});

test("an order without a broker says that nothing was sent, and no transmitter can be started", async ({ page }) => {
  await signIn(page);
  await openArea(page, "orders");
  const orders = page.getByRole("region", { name: "Node orders" });
  await expect(orders.getByLabel("Node")).toHaveValue("mpx-e2e", slow);
  await expect(orders.getByRole("option", { name: "Start the transmitter" })).toHaveCount(0);
  await orders.getByRole("button", { name: "Send order" }).click();
  await expect(orders.getByRole("alert")).toHaveText("The server has no MQTT broker: nothing was sent.", slow);
});
