// NEXUSWAVE-STUDIO - browser tests: first administrator, signing in, accounts and roles, second factor, audit, backup and restore.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { expect, test, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { openArea } from "../areas";
import { startStack, totp, type Stack } from "../stack";

test.describe.configure({ mode: "serial" });

let stack: Stack;
let page: Page;
const failures: string[] = [];
// Made for the run: nothing here is a real password.
const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
const NEW_PASSWORD = `${PASSWORD}-changed`;

test.beforeAll(async ({ browser }) => {
  stack = await startStack();
  page = await browser.newPage({ baseURL: stack.url, ignoreHTTPSErrors: true, locale: "en-US" });
  // An error of the page or something its security policy blocks fails the run.
  page.on("pageerror", (error) => failures.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error" && /Content Security Policy|Uncaught/.test(message.text())) failures.push(message.text());
  });
  page.on("dialog", (dialog) => void dialog.accept());
});

test.afterAll(async () => {
  await page?.close();
  await stack?.stop();
});

test.afterEach(() => {
  expect(failures).toEqual([]);
});

const panel = () => page.locator("section", { has: page.getByRole("heading", { name: "Accounts", exact: true }) });
const signInForm = () => panel().locator("form", { has: page.getByRole("button", { name: "Sign in" }) }).first();
const row = (name: string) => panel().locator("li").filter({ has: page.locator(":scope > span:first-child", { hasText: new RegExp(`^${name}(?: [(].*)?$`) }) });
const newAccount = () => panel().locator("form", { has: page.getByRole("heading", { name: "New account" }) });

async function signIn(name: string, password: string) {
  await openArea(page, "accounts");
  await signInForm().getByLabel("Name").fill(name);
  await signInForm().getByLabel("Password").fill(password);
  await signInForm().getByRole("button", { name: "Sign in" }).click();
}

async function signOut() {
  await panel().getByRole("button", { name: "Sign out" }).click();
  await expect(signInForm()).toBeVisible();
}

async function addAccount(name: string, role: string) {
  await newAccount().getByLabel("Name").fill(name);
  await newAccount().getByLabel("Password").fill(PASSWORD);
  await newAccount().getByLabel("Role").selectOption(role);
  await newAccount().getByRole("button", { name: "Add" }).click();
  await expect(row(name)).toBeVisible();
}

test("a first visit is offered signing in, not a read token", async () => {
  await page.goto("/");
  await expect(page.getByText("Sign in to see the nodes and the audio chain.")).toBeVisible();
  await expect(signInForm()).toBeVisible();
  await expect(page.getByLabel("Read token")).toBeHidden();
  for (const name of ["Audio chain", "Alarms", "Automation", "Updates", "System"]) await expect(page.getByRole("heading", { name, exact: true })).toHaveCount(0);
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("the administrator token of the server makes the first administrator", async () => {
  await panel().getByLabel("Administrator token of the server").fill(stack.adminToken);
  await panel().locator("form", { has: page.getByLabel("Administrator token of the server") }).locator('button[type="submit"]').click();
  await expect(newAccount().getByLabel("Role")).toHaveValue("admin");
  await addAccount("boss", "admin");
  await panel().getByRole("button", { name: "Sign out" }).click();
});

test("a wrong password says so and the right one shows the chain", async () => {
  await signIn("boss", `${PASSWORD}-wrong`);
  await expect(panel().getByRole("alert")).toBeVisible();
  await signIn("boss", PASSWORD);
  await expect(panel().getByText("Signed in as boss")).toBeVisible();
  await openArea(page, "chain");
  await expect(page.getByRole("heading", { name: "Audio chain" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Audio chain" }).getByText("Simulated values: not measured on real equipment.")).toBeVisible();
  await expect(page.locator(".nx-chain-node").first()).toBeVisible();
  await openArea(page, "accounts");
});

test("the administrator adds accounts and each role sees only its own", async () => {
  await expect(panel().getByRole("heading", { name: "Accounts of the server" })).toBeVisible();
  await addAccount("tech", "technician");
  await addAccount("oper", "operator");
  await addAccount("viewer", "observer");
  await row("viewer").getByRole("combobox").selectOption("operator");
  await expect(panel().getByRole("alert")).toHaveText("Done.");
  await expect(row("viewer").getByRole("combobox")).toHaveValue("operator");
  await row("viewer").getByRole("combobox").selectOption("observer");
  await expect(row("viewer").getByRole("combobox")).toHaveValue("observer");
  await signOut();

  await signIn("viewer", PASSWORD);
  await expect(panel().getByText("Signed in as viewer")).toBeVisible();
  await expect(panel().getByRole("heading", { name: "Accounts of the server" })).toHaveCount(0);
  await expect(panel().getByRole("heading", { name: "Audit log" })).toHaveCount(0);
  await signOut();

  await signIn("tech", PASSWORD);
  await expect(panel().getByRole("heading", { name: "Audit log" })).toBeVisible();
  await expect(panel().locator("tbody tr").first()).toBeVisible();
  await expect(panel().getByRole("heading", { name: "Accounts of the server" })).toHaveCount(0);
  await signOut();
});

test("the own password can be changed", async () => {
  await signIn("oper", PASSWORD);
  const form = panel().locator("form", { has: page.getByRole("heading", { name: "Change password" }) });
  await form.getByLabel("Current password").fill(PASSWORD);
  await form.getByLabel("New password").fill(NEW_PASSWORD);
  await form.locator('button[type="submit"]').click();
  await expect(panel().getByRole("alert")).toHaveText("Done.");
  await signOut();
  await signIn("oper", NEW_PASSWORD);
  await expect(panel().getByText("Signed in as oper")).toBeVisible();
  await signOut();
});

test("the second factor is turned on with a QR code, takes a recovery code once and is turned off", async () => {
  await signIn("viewer", PASSWORD);
  const password = () => panel().locator("form", { has: page.getByRole("button", { name: /^Turn (on|off)$/ }) }).first().getByLabel("Password");
  await password().fill(PASSWORD);
  await panel().getByRole("button", { name: "Turn on" }).click();
  const secret = (await panel().locator("code").first().innerText()).replace(/\s/g, "");
  await expect(panel().locator("form svg[role=img]")).toBeVisible();
  await panel().locator('input[name="code"]').fill(totp(secret));
  await panel().locator("form", { has: page.locator('input[name="code"]') }).getByRole("button", { name: "Turn on" }).click();
  await expect(panel().getByRole("button", { name: "Turn off" })).toBeVisible();
  const codes = panel().locator("li code");
  await expect(codes.first()).toBeVisible();
  const issued = await codes.allInnerTexts();
  // The codes and the rest of the panel fit a phone.
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 360, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.setViewportSize(size);
  await signOut();

  await signIn("viewer", PASSWORD);
  await expect(signInForm().locator('input[name="code"]')).toBeVisible();
  // A code is used once: the one of the next half minute, which the server also takes.
  await signInForm().locator('input[name="code"]').fill(totp(secret, 1));
  await signInForm().getByRole("button", { name: "Sign in" }).click();
  await expect(panel().getByText("Signed in as viewer")).toBeVisible();
  await signOut();

  // A recovery code stands in for the application, one time only.
  for (const accepted of [true, false]) {
    await signIn("viewer", PASSWORD);
    await signInForm().locator('input[name="code"]').fill(issued[0]!);
    await signInForm().getByRole("button", { name: "Sign in" }).click();
    if (accepted) {
      await expect(panel().getByText(`Recovery codes left: ${issued.length - 1}`)).toBeVisible();
      await signOut();
    } else {
      await expect(panel().getByRole("alert")).toBeVisible();
      await expect(panel().getByText("Signed in as viewer")).toHaveCount(0);
    }
  }
  await signInForm().locator('input[name="code"]').fill(issued[1]!);
  await signIn("viewer", PASSWORD);
  await expect(panel().getByText("Signed in as viewer")).toBeVisible();
  await password().fill(PASSWORD);
  await panel().getByRole("button", { name: "Turn off" }).click();
  await expect(panel().getByRole("button", { name: "Turn on" })).toBeVisible();
  await signOut();
});

test("a backup is downloaded and restored", async () => {
  await signIn("boss", PASSWORD);
  const save = panel().locator("form", { has: page.getByRole("button", { name: "Download" }) });
  await save.getByLabel("Passphrase").fill(PASSWORD);
  const [download] = await Promise.all([page.waitForEvent("download"), save.getByRole("button", { name: "Download" }).click()]);
  const path = await download.path();
  expect(JSON.parse(await readFile(path, "utf8"))).toBeTruthy();

  await row("oper").getByRole("button", { name: "Remove" }).click();
  await expect(row("oper")).toHaveCount(0);

  const restore = panel().locator("form", { has: page.getByLabel("Backup file") });
  await restore.getByLabel("Backup file").setInputFiles({ name: download.suggestedFilename(), mimeType: "application/json", buffer: await readFile(path) });
  await restore.getByLabel("Passphrase").fill(PASSWORD);
  await restore.locator('input[name="confirm"]').fill("restore");
  await restore.getByRole("button", { name: "Restore" }).click();
  // Everybody is signed out after a restore.
  await expect(signInForm()).toBeVisible();
  await signIn("boss", PASSWORD);
  await expect(row("oper")).toBeVisible();
});

test("nothing that was read stays on the screen after signing out", async () => {
  await signOut();
  await expect(page.locator(".nx-chain-node")).toHaveCount(0);
  await expect(page.getByText("Sign in to see the nodes and the audio chain.")).toBeVisible();
});
