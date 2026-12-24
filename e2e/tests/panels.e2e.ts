// NEXUSWAVE-STUDIO - browser tests: alarms, automation, RDS editor, system and help panels of a signed in administrator.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
// The page reads the server again every few seconds.
const slow = { timeout: 15_000 };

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

async function signIn(page: Page) {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  const form = page.locator("form", { has: page.locator('input[name="name"]') });
  await form.getByLabel("Name").fill("boss");
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Signed in as boss")).toBeVisible();
}

test("alarms are read and a source is chosen by hand, released and the schedule saved", async ({ page }) => {
  await signIn(page);
  await openArea(page, "alarms");
  await expect(page.getByRole("region", { name: "Alarms" })).toHaveAttribute("aria-busy", "false", slow);

  await openArea(page, "automation");
  const automation = page.getByRole("region", { name: "Automation", exact: true });
  await expect(automation.getByText("It only selects a source and a profile. It never switches RF on.")).toBeVisible(slow);
  const why = automation.getByRole("definition").filter({ hasText: /^Chosen by hand$/ });
  await expect(why).toHaveCount(0);
  await automation.getByRole("button", { name: "Select", exact: true }).click();
  await expect(why).toBeVisible(slow);
  await automation.getByRole("button", { name: "Release", exact: true }).click();
  await expect(why).toHaveCount(0, slow);

  await automation.getByRole("button", { name: "Edit schedule" }).click();
  await automation.getByRole("button", { name: "Save", exact: true }).click();
  await expect(automation.getByRole("button", { name: "Edit schedule" })).toBeVisible(slow);
  await automation.getByText("Automation history").click();
  await expect(automation.getByRole("listitem").filter({ hasText: "Schedule saved" }).first()).toBeVisible(slow);
});

test("the RDS editor checks what is typed", async ({ page }) => {
  await signIn(page);
  await openArea(page, "rds");
  const rds = page.getByRole("region", { name: "RDS editor" });
  await rds.getByRole("button", { name: "Show" }).click();
  // RadioText Plus is shown from the Advanced profile; the editor starts in the Basic one.
  await expect(rds.getByLabel(/^Title of what plays/)).toHaveCount(0);
  await rds.getByRole("radio", { name: "Advanced" }).check();
  const invalid = rds.getByText("PI must be four hexadecimal digits and not begin with 0.");
  await expect(invalid).toBeVisible();
  await rds.getByLabel(/^Programme identification/).fill("c201");
  await expect(rds.getByLabel(/^Programme identification/)).toHaveValue("C201");
  await expect(invalid).toHaveCount(0);
  await rds.getByLabel(/^RadioText \(up to/).fill("Now Blue Sky by The Waves");
  await rds.getByLabel(/^Title of what plays/).fill("Blue Sky");
  await expect(rds.getByTestId("rds-preview-text").locator("mark")).toHaveText("Blue Sky");
  await rds.getByLabel(/^Artist of what plays/).fill("Nobody");
  await expect(rds.getByText("The artist must be a part of the RadioText, at most 32 characters when there is a title.")).toBeVisible();
});

test("the system panel shows the server and its log, and help says the version", async ({ page }) => {
  await signIn(page);
  await openArea(page, "system");
  const system = page.getByRole("region", { name: "System", exact: true });
  await system.getByRole("button", { name: "Show", exact: true }).click();
  // A signed in administrator is not asked for the token.
  await expect(system.getByLabel("Administrator token")).toHaveCount(0);
  await expect(system.getByText("Server version")).toBeVisible();
  await system.getByRole("button", { name: "Show the log" }).click();
  await expect(system.getByRole("heading", { name: "Server log" })).toBeVisible();

  await openArea(page, "help");
  const help = page.getByRole("region", { name: "Help and about" });
  await help.getByRole("button", { name: "Show" }).click();
  await expect(help.getByText(/^Studio version: \d/)).toBeVisible();

  // The search of the help leaves the topics that have the words, open.
  await help.getByRole("searchbox", { name: "Search the help" }).fill("alternative frequencies");
  await expect(help.locator("details")).toHaveCount(1);
  await expect(help.getByText(/^The editor works in this browser/)).toBeVisible();
  await help.getByRole("searchbox").fill("zzzz");
  await expect(help.getByRole("status")).toHaveText("No help topic has all those words.");

  // Each section has its own help, written only while it is open.
  await openArea(page, "system");
  await system.getByText("Help for this section").click();
  await expect(system.getByText(/^For a signed in administrator or technician/)).toBeVisible();
});
