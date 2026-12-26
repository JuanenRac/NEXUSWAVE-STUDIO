// NEXUSWAVE-STUDIO - takes the screenshots of the README from the running software.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
//
// It starts NEXUSWAVE-SERVER with its simulated audio chain, sends it the heartbeats that NEXUSWAVE-TEST prints for two
// simulated nodes, serves the built console with a proxy to that server and photographs it in a headless browser.
// It then makes accounts for this run only and photographs the pages behind them: themes, accounts, second factor (its secret and
// recovery codes covered), backup, audit log and updates (played by the simulator of the server).
// Needs: npm ci and npm run build here, npm ci in the server, Python, and `npm install --no-save playwright` here.

import { spawn, spawnSync } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { preview } from "vite";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const serverDir = resolve(process.env.SERVER_DIR ?? resolve(root, "../NEXUSWAVE-SERVER"));
const testDir = resolve(process.env.TEST_DIR ?? resolve(root, "../NEXUSWAVE-TEST"));
const output = resolve(root, "docs/screenshots");
const python = process.env.PYTHON ?? (process.platform === "win32" ? "py" : "python3");
const serverPort = 18190;
const serverUrl = `http://127.0.0.1:${serverPort}`;
const token = randomBytes(24).toString("hex");
const adminToken = randomBytes(24).toString("hex");
const password = randomBytes(18).toString("base64url");
const data = mkdtempSync(resolve(tmpdir(), "nexuswave-shots-"));

const server = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
  cwd: serverDir,
  stdio: "inherit",
  env: { ...process.env, NEXUSWAVE_HOST: "127.0.0.1", NEXUSWAVE_PORT: String(serverPort), NEXUSWAVE_INGEST_TOKEN: token, NEXUSWAVE_SIMULATE_CHAIN: "1", NEXUSWAVE_SIMULATE_AUTOMATION: "1", NEXUSWAVE_MQTT_URL: "", NEXUSWAVE_DATA_DIR: data, NEXUSWAVE_ADMIN_TOKEN: adminToken, NEXUSWAVE_UPDATE_SIMULATE: "1" },
});

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** The window is made as tall as the page for the picture: the header and the status bar stay at their ends instead of being drawn across the middle. */
async function whole(page, file) {
  const size = page.viewportSize();
  await page.evaluate(() => window.scrollTo(0, 0));
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: size.width, height: Math.max(size.height, height) });
  await page.waitForTimeout(700);
  await page.screenshot({ path: resolve(output, file) });
  await page.setViewportSize(size);
  console.log(`wrote docs/screenshots/${file}`);
}

/** The sign-in screen: a second server that asks who is reading. */
async function signIn() {
  const folder = mkdtempSync(resolve(tmpdir(), "nexuswave-shots-login-"));
  const port = 18191;
  const gated = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
    cwd: serverDir,
    stdio: "inherit",
    env: { ...process.env, NEXUSWAVE_HOST: "127.0.0.1", NEXUSWAVE_PORT: String(port), NEXUSWAVE_REQUIRE_LOGIN: "1", NEXUSWAVE_ADMIN_TOKEN: adminToken, NEXUSWAVE_MQTT_URL: "", NEXUSWAVE_DATA_DIR: folder },
  });
  let gate;
  try {
    await until("the second server", async () => (await fetch(`http://127.0.0.1:${port}/healthz`)).ok, 30_000);
    gate = await preview({ root, logLevel: "warn", preview: { host: "127.0.0.1", port: 4174, strictPort: true, proxy: { "/api": `http://127.0.0.1:${port}` } } });
    const context = await browser.newContext({ viewport: { width: 1100, height: 760 }, colorScheme: "dark", locale: "en-GB" });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4174/");
    await page.getByTestId("splash").waitFor({ state: "detached" });
    await page.locator('.nx-shell[data-gate]').waitFor();
    await whole(page, "sign-in.png");
    await context.close();
  } finally {
    await gate?.close();
    const left = new Promise((done) => gated.once("exit", done));
    if (gated.kill()) await left;
    rmSync(folder, { recursive: true, force: true });
  }
}

async function until(what, check, limitMs) {
  const end = Date.now() + limitMs;
  while (Date.now() < end) {
    if (await check().catch(() => false)) return;
    await pause(500);
  }
  throw new Error(`timed out waiting for ${what}`);
}

/** One heartbeat of a simulated node, as the simulator of NEXUSWAVE-TEST prints it. */
async function heartbeat(node) {
  const run = spawnSync(python, ["-m", "nexuswave_test", "--node-id", node, "--count", "1"], { encoding: "utf8", env: { ...process.env, PYTHONPATH: resolve(testDir, "src") } });
  if (run.status !== 0) throw new Error(`simulator failed: ${run.stderr}`);
  const answer = await fetch(`${serverUrl}/api/v1/messages`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: run.stdout.trim() });
  if (answer.status !== 202) throw new Error(`the server refused the heartbeat: ${answer.status}`);
}

/** Made-up readings of the network paths and of a transmitter, each marked as simulated, for the drawings that show them. */
async function telemetry(node) {
  const send = async (msg_type, metrics) => {
    const stamp = Date.now();
    const answer = await fetch(`${serverUrl}/api/v1/messages`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ schema_version: "0.0.1", msg_type, msg_id: `${node}-${msg_type}-${stamp}`, timestamp_ms: stamp, source: node, payload: { node_id: node, simulated: true, metrics } }) });
    if (answer.status !== 202) throw new Error(`the server refused ${msg_type}: ${answer.status}`);
  };
  await send("audio.mpx.status", { sync_error_us: 4, path_a_up: 1, path_b_up: 1, path_a_missed: 2, path_b_missed: 0, path_differential_ms: 1.5 });
  await send("transmitter.status", { forward_power_w: 42, power_setpoint_w: 45, power_max_w: 50, fault_active: 0, interlock_open: 0, muted: 0, frequency_mhz: 98.7 });
}

async function addAccount(name, role) {
  const answer = await fetch(`${serverUrl}/api/v1/users`, { method: "POST", headers: { authorization: `Bearer ${adminToken}`, "content-type": "application/json" }, body: JSON.stringify({ name, role, password }) });
  if (!answer.ok) throw new Error(`account ${name}: ${answer.status} ${await answer.text()}`);
}

/** The one-time code of a base32 secret, as an authenticator application computes it. */
function oneTimeCode(secret) {
  const bits = [...secret].map((letter) => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(letter).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from(bits.match(/.{8}/g).map((byte) => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000)));
  const mac = createHmac("sha1", key).update(counter).digest();
  const offset = mac[mac.length - 1] & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** Themes, accounts, second factor and updates. */
async function pages() {
  await addAccount("demo-admin", "admin");
  await addAccount("demo-technician", "technician");
  await addAccount("demo-observer", "observer");
  const context = await browser.newContext({ viewport: { width: 1100, height: 700 }, colorScheme: "dark", locale: "en-GB" });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/");
  await page.getByTestId("splash").waitFor({ state: "detached" });
  await page.getByRole("heading", { name: "ip-mpx-sim" }).waitFor();

  const theme = page.locator("header select").nth(1);
  for (const id of ["nexuswave-light", "forest", "contrast-dark"]) {
    await theme.selectOption(id);
    await page.waitForTimeout(400);
    await page.screenshot({ path: resolve(output, `theme-${id}.png`) });
  }
  await theme.selectOption("nexuswave");
  const open = (area) => page.locator(`nav button[data-area="${area}"]`).click();
  // The path of the signal with the transmitter opened: the drawing asks for its figures while the status is shown.
  await telemetry("ip-mpx-sim");
  await open("status");
  const path = page.locator('section[aria-labelledby="path-title"]');
  await path.locator(".nx-stage").last().click();
  await path.getByTestId("stage-detail").waitFor();
  await page.waitForTimeout(11_000);
  await path.screenshot({ path: resolve(output, "signal-path.png"), style: ".nx-shell > header, .nx-shell > footer, .nx-statusbar { visibility: hidden !important; }" });
  console.log("wrote docs/screenshots/signal-path.png");
  for (const area of ["chain", "alarms", "automation", "emission", "transmitter", "system", "help", "orders"]) {
    for (const node of ["audio-dsp-sim", "ip-mpx-sim"]) await heartbeat(node);
    await telemetry("ip-mpx-sim");
    await open(area);
    await page.waitForTimeout(1500);
    // Help and about: one topic is opened to show its text.
    if (area === "help") await page.locator(".nx-help-card summary").first().click();
    await page.waitForTimeout(500);
    await whole(page, `area-${area}.png`);
  }
  // The RDS editor with made-up settings; nothing is sent.
  await open("rds");
  const rds = page.getByRole("region", { name: "RDS editor" });
  await rds.getByRole("button", { name: "Show" }).click();
  // The editor shows the fields of the profile chosen: the complete one has them all.
  await rds.locator('input[name="rds-profile"]').last().check();
  for (const [label, value] of [
    [/^Programme identification/, "C201"], [/^Programme name \(PS/, "NEXUS FM"], [/^Programme type name/, "ROCK"],
    [/^RadioText \(up to/, "Now playing Blue Sky by The Waves"], [/^Title of what plays/, "Blue Sky"], [/^Artist of what plays/, "The Waves"],
    [/^Long programme name/, "Nexus Wave Radio"], [/^Extended country code/, "E2"], [/^Alternative frequencies/, "87.6,98.7"],
  ]) await rds.getByLabel(label).fill(value);
  await rds.locator('select[name="lic"]').selectOption("0A");
  await rds.getByLabel(/^Programme type \(PTY\)/).selectOption("11");
  await rds.getByLabel(/^Traffic programme/).check();
  // Back to the top: the preview and the menu follow the scroll.
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
  await page.waitForTimeout(400);
  await whole(page, "area-rds.png");
  await rds.getByRole("button", { name: "Hide" }).click();

  // The history holds the readings of the simulated chain since the server started.
  await open("status");
  await open("history");
  await page.getByTestId("history-span").selectOption("15min");
  await page.locator(".nx-chart").first().waitFor();
  await page.waitForTimeout(11_000);
  await whole(page, "area-history.png");

  await open("accounts");

  const accounts = page.locator("section", { has: page.getByRole("heading", { name: "Accounts", exact: true }) });
  const updates = page.locator("section", { has: page.getByRole("heading", { name: "Updates", exact: true }) });
  const picture = async (name, locator, ...secrets) => {
    await page.waitForTimeout(400);
    await locator.screenshot({ path: resolve(output, `${name}.png`), mask: secrets, maskColor: "#5e656e", style: ".nx-shell > header, .nx-shell > footer, .nx-statusbar { visibility: hidden !important; }" });
    console.log(`wrote docs/screenshots/${name}.png`);
  };
  await accounts.getByRole("button", { name: "Show" }).click();
  await accounts.locator('input[name="name"]').first().fill("demo-admin");
  await accounts.locator('input[name="password"]').first().fill(password);
  await accounts.locator("form").first().locator('button[type="submit"]').click();
  await accounts.locator("li", { hasText: "demo-observer" }).waitFor();
  await accounts.locator("td").first().waitFor();
  // The times of the audit log are the ones of this run: they are covered.
  await picture("accounts", accounts, accounts.locator("td:first-child"));

  // The second factor: what is secret is covered before the picture is taken.
  const switchOn = accounts.locator("h3 + form", { has: page.getByRole("button", { name: "Turn on" }) });
  await switchOn.locator('input[name="password"]').fill(password);
  await switchOn.getByRole("button", { name: "Turn on" }).click();
  const qr = accounts.getByRole("img", { name: "QR code for the authenticator application" });
  await qr.waitFor();
  const setup = accounts.locator("form", { has: page.locator('input[name="code"]') });
  const secret = (await setup.locator("code").textContent()).trim();
  await picture("two-factor-setup", setup, qr, setup.locator("code"), setup.locator("a"));
  await setup.locator('input[name="code"]').fill(oneTimeCode(secret));
  await setup.locator('button[type="submit"]').click();
  const codes = accounts.locator("div", { has: page.locator("ul li code") }).last();
  await codes.waitFor();
  await picture("two-factor-recovery-codes", codes, codes.locator("li code"));

  await open("updates");
  await updates.getByRole("button", { name: "Show" }).click();
  await updates.getByRole("button", { name: "Check" }).first().click();
  await updates.locator('input[name="confirm"]').waitFor();
  await picture("updates", updates);
  await context.close();
}

let web;
let browser;
try {
  await until("the server", async () => (await fetch(`${serverUrl}/healthz`)).ok, 30_000);
  web = await preview({ root, logLevel: "warn", preview: { host: "127.0.0.1", port: 4173, strictPort: true, proxy: { "/api": serverUrl } } });
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined, args: ["--lang=en-GB"] });
  mkdirSync(output, { recursive: true });

  const shots = [
    { file: "studio-dark.png", scheme: "dark", width: 1100 },
    { file: "studio-light.png", scheme: "light", width: 1100 },
    { file: "studio-phone.png", scheme: "dark", width: 390 },
  ];
  for (const shot of shots) {
    // The simulation makes the peak limiter act for part of each minute: take the picture while it does.
    await until("the limiter to act", async () => (await (await fetch(`${serverUrl}/api/v1/chain`)).json()).nodes.some((node) => node.peak_limiter.active), 90_000);
    for (const node of ["audio-dsp-sim", "ip-mpx-sim"]) await heartbeat(node);
    await telemetry("ip-mpx-sim");
    const context = await browser.newContext({ viewport: { width: shot.width, height: 700 }, colorScheme: shot.scheme, locale: "en-GB", deviceScaleFactor: shot.width < 500 ? 2 : 1 });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/");
    await page.getByTestId("splash").waitFor({ state: "detached" });
    // The console is dark until a theme is chosen.
    if (shot.scheme === "light") await page.locator("header select").nth(1).selectOption("nexuswave-light");
    await page.getByRole("heading", { name: "ip-mpx-sim" }).waitFor();
    await page.locator("li", { hasText: "Online" }).nth(1).waitFor();
    // The first screens of the phone only; the whole page is very long.
    if (shot.width < 500) {
      await page.setViewportSize({ width: shot.width, height: 1500 });
      await page.waitForTimeout(700);
      await page.screenshot({ path: resolve(output, shot.file) });
    } else await whole(page, shot.file);
    await context.close();
  }
  await signIn();
  await pages();
} finally {
  await browser?.close();
  await web?.close();
  // The server saves once more when it is stopped: its folder is removed after it has left.
  const left = new Promise((done) => server.once("exit", done));
  if (server.kill()) await left;
  rmSync(data, { recursive: true, force: true });
}
