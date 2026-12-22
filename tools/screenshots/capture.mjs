// NEXUSWAVE-STUDIO - takes the screenshots of the README from the running software.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
//
// It starts NEXUSWAVE-SERVER with its simulated audio chain, sends it the heartbeats that NEXUSWAVE-TEST prints for two
// simulated nodes, serves the built console with a proxy to that server and photographs it in a headless browser.
// Needs: npm ci and npm run build here, npm ci in the server, Python, and `npm install --no-save playwright` here.

import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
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

const server = spawn(process.execPath, ["--import", "tsx", "src/server.ts"], {
  cwd: serverDir,
  stdio: "inherit",
  env: { ...process.env, NEXUSWAVE_HOST: "127.0.0.1", NEXUSWAVE_PORT: String(serverPort), NEXUSWAVE_INGEST_TOKEN: token, NEXUSWAVE_SIMULATE_CHAIN: "1", NEXUSWAVE_MQTT_URL: "" },
});

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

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

let web;
let browser;
try {
  await until("the server", async () => (await fetch(`${serverUrl}/healthz`)).ok, 30_000);
  web = await preview({ root, logLevel: "warn", preview: { host: "127.0.0.1", port: 4173, strictPort: true, proxy: { "/api": serverUrl } } });
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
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
    const context = await browser.newContext({ viewport: { width: shot.width, height: 700 }, colorScheme: shot.scheme, locale: "en-GB", deviceScaleFactor: shot.width < 500 ? 2 : 1 });
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/");
    await page.getByRole("heading", { name: "ip-mpx-sim" }).waitFor();
    await page.locator("li", { hasText: "Online" }).nth(1).waitFor();
    await page.screenshot({ path: resolve(output, shot.file), fullPage: true });
    await context.close();
    console.log(`wrote docs/screenshots/${shot.file}`);
  }
} finally {
  await browser?.close();
  await web?.close();
  server.kill();
}
