// NEXUSWAVE-STUDIO - browser tests: themes, the eight languages and narrow windows.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import { devices, expect, test, type Page } from "@playwright/test";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { openArea } from "../areas";
import { startStack, type Stack } from "../stack";

const themes = JSON.parse(readFileSync(new URL("../../src/ui/theme/themes.json", import.meta.url), "utf8")) as { id: string; colors: { bg: string } }[];
const LANGUAGES = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];
const PASSWORD = `Run-${randomBytes(12).toString("hex")}-phrase`;
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16)).join(", ")})`;

let stack: Stack;
test.beforeAll(async ({ browser }) => {
  stack = await startStack();
  const context = await browser.newContext({ ignoreHTTPSErrors: true });
  const headers = { authorization: `Bearer ${stack.adminToken}` };
  // The longest name the server takes, to see that it does not push the page wider than the window.
  for (const [name, role] of [["boss", "admin"], ["a-technician-with-a-long-name.01", "technician"]]) {
    expect((await context.request.post(`${stack.url}/api/v1/users`, { headers, data: { name, password: PASSWORD, role } })).status()).toBe(201);
  }
  await context.close();
});
test.afterAll(async () => {
  await stack?.stop();
});

/** How many pixels the page is wider than the window, and the first element that sticks out. */
// Measured against the window asked for: a phone zooms out to fit a page that is too wide, and then nothing seems to stick out.
const overflow = (page: Page) => page.evaluate((width) => {
  if (document.documentElement.scrollWidth <= width) return "";
  const out = [...document.querySelectorAll("body *")].filter((element) => !element.closest(".nx-table") && element.getBoundingClientRect().right > width + 0.5);
  return `${document.documentElement.scrollWidth - width}px: ${out.slice(0, 3).map((element) => element.outerHTML.slice(0, 120)).join(" | ")}`;
}, page.viewportSize()!.width);

const AREAS = ["status", "history", "alarms", "chain", "automation", "transmitter", "rds", "accounts", "updates", "system", "help", "orders"] as const;

async function signInAndOpenAll(page: Page) {
  await page.goto(stack.url);
  await openArea(page, "accounts");
  await page.locator('input[name="name"]').fill("boss");
  await page.locator('form:has(input[name="name"]) input[name="password"]').fill(PASSWORD);
  await page.locator('form:has(input[name="name"]) button[type="submit"]').click();
  await expect(page.locator("tbody tr").first()).toBeVisible();
  await openArea(page, "chain");
  await expect(page.locator(".nx-chain-node").first()).toBeVisible();
  for (const area of AREAS) {
    await openArea(page, area);
    const closed = page.locator(".nx-area:not([hidden]) section > button[aria-expanded=false]");
    // Checked after each one: a panel that widens a phone page is named here, instead of the next button being out of reach.
    while ((await closed.count()) > 0) {
      const panel = await closed.first().getAttribute("aria-describedby");
      await closed.first().click();
      expect(await overflow(page), `after opening ${panel}`).toBe("");
    }
    expect(await overflow(page), `area ${area}`).toBe("");
  }
  await openArea(page, "updates");
  await expect(page.locator('select[name="component"]')).toBeVisible();
  // The editor of the schedule is the widest form of the page.
  await openArea(page, "automation");
  await page.locator("section[aria-labelledby=automation-title] > button").click();
  await expect(page.locator('section[aria-labelledby=automation-title] input[type="time"], section[aria-labelledby=automation-title] fieldset').first()).toBeVisible();
}

test("every theme paints the page and the choice is kept", async ({ page }) => {
  await page.goto(stack.url);
  const picker = page.locator("header select").nth(1);
  for (const theme of themes) {
    await picker.selectOption(theme.id);
    await expect(page.locator("html")).toHaveAttribute("data-theme", theme.id);
    await expect(page.locator("body")).toHaveCSS("background-color", rgb(theme.colors.bg));
  }
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", themes.at(-1)!.id);
});

test("each of the eight languages is shown, said to the browser and kept", async ({ page }) => {
  await page.goto(stack.url);
  const picker = page.locator("header select").first();
  const seen = new Set<string>();
  for (const language of LANGUAGES) {
    await picker.selectOption(language);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    seen.add(await page.locator("main").innerText());
  }
  expect(seen.size).toBe(LANGUAGES.length);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt");
  await expect(picker).toHaveValue("pt");
});

test("a first visit is dark, whatever the system, and the menu shows one area at a time", async ({ browser }) => {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, locale: "en-US", colorScheme: "light" });
  const page = await context.newPage();
  await page.goto(stack.url);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "nexuswave");
  await openArea(page, "help");
  await expect(page.locator(".nx-area:not([hidden])")).toHaveCount(1);
  await expect(page.locator('nav button[aria-current="page"]')).toHaveAttribute("data-area", "help");
  // Orders to equipment are not offered before signing in.
  await expect(page.locator('nav button[data-area="orders"]')).toHaveCount(0);
  await context.close();
});

test("the language of the browser is the one of a first visit", async ({ browser }) => {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, locale: "ja-JP" });
  const page = await context.newPage();
  await page.goto(stack.url);
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");
  await context.close();
});

for (const [label, options] of [
  ["a narrow window", { viewport: { width: 480, height: 800 } }],
  ["a phone", { ...devices["Pixel 7"], defaultBrowserType: undefined }],
  ["the narrowest phone", { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }],
] as const) {
  test(`${label}: signing in and every panel fit in all the languages`, async ({ browser }) => {
    const context = await browser.newContext({ ...options, ignoreHTTPSErrors: true, locale: "en-US" });
    const page = await context.newPage();
    await page.goto(stack.url);
    await expect(page.locator('input[name="name"]')).toBeVisible();
    for (const language of LANGUAGES) {
      await page.locator("header select").first().selectOption(language);
      expect(await overflow(page), `signed out, ${language}`).toBe("");
    }
    await page.locator("header select").first().selectOption("en");
    await signInAndOpenAll(page);
    for (const language of LANGUAGES) {
      await page.locator("header select").first().selectOption(language);
      for (const area of AREAS) {
        await openArea(page, area);
        expect(await overflow(page), `signed in, ${area}, ${language}`).toBe("");
      }
    }
    await context.close();
  });
}
