// NEXUSWAVE-STUDIO - browser tests: the installation as it is deployed. The server of the sibling checkout (built before) with its
// simulated chain, automation and updates, login required, and in front of it the HTTPS front of the same server serving the
// built Studio. Everything is on 127.0.0.1, in a folder of its own that is deleted at the end.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createHmac, randomBytes } from "node:crypto";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const studio = resolve(fileURLToPath(new URL("..", import.meta.url)));
const server = resolve(process.env.NEXUSWAVE_SERVER_DIR || join(studio, "..", "NEXUSWAVE-SERVER"));

export interface Stack {
  url: string;
  /** The API of the server itself, where the services of the installation connect. */
  apiUrl: string;
  /** The administrator token of the server, to make the first account. */
  adminToken: string;
  stop: () => Promise<void>;
}

const freePort = (): Promise<number> =>
  new Promise((done, fail) => {
    const probe = createServer().on("error", fail);
    probe.listen(0, "127.0.0.1", () => {
      const { port } = probe.address() as { port: number };
      probe.close(() => done(port));
    });
  });

/** A certificate made for this run only. */
function certificate(folder: string): { cert: string; key: string } {
  const cert = join(folder, "server.crt");
  const key = join(folder, "server.key");
  const env = { ...process.env };
  delete env.OPENSSL_CONF;
  const made = spawnSync("openssl", [
    "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "2", "-subj", "/CN=localhost",
    "-addext", "subjectAltName=DNS:localhost,IP:127.0.0.1", "-keyout", key, "-out", cert,
  ], { env, encoding: "utf8" });
  if (made.status !== 0) throw new Error(`openssl could not make the certificate: ${made.stderr ?? made.error}`);
  return { cert, key };
}

export async function startStack(extra: Record<string, string> = {}): Promise<Stack> {
  for (const needed of [join(studio, "dist", "index.html"), join(server, "dist", "server.mjs"), join(server, "dist", "web.mjs")]) {
    if (!existsSync(needed)) throw new Error(`${needed} is missing: run "npm ci && npm run build" in Studio and in the server first`);
  }
  const folder = mkdtempSync(join(tmpdir(), "nexuswave-e2e-"));
  const { cert, key } = certificate(folder);
  const apiPort = await freePort();
  const webPort = await freePort();
  const adminToken = randomBytes(24).toString("hex");
  const children: ChildProcess[] = [];
  const log: string[] = [];
  const stop = async () => {
    await Promise.all(children.map((child) => new Promise<void>((done) => {
      if (child.exitCode !== null || child.signalCode !== null) return done();
      child.once("exit", () => done());
      child.kill();
    })));
    rmSync(folder, { recursive: true, force: true, maxRetries: 5 });
  };
  const start = (file: string, env: Record<string, string>) => {
    const child = spawn(process.execPath, [file], { cwd: server, env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "pipe"] });
    for (const stream of [child.stdout, child.stderr]) stream?.on("data", (chunk) => log.push(String(chunk)));
    children.push(child);
  };
  start("dist/server.mjs", {
    NEXUSWAVE_HOST: "127.0.0.1", NEXUSWAVE_PORT: String(apiPort), NEXUSWAVE_DATA_DIR: join(folder, "data"), NEXUSWAVE_ADMIN_TOKEN: adminToken,
    NEXUSWAVE_READ_TOKEN: "", NEXUSWAVE_REQUIRE_LOGIN: "1", NEXUSWAVE_TRUSTED_PROXY: "127.0.0.2", NEXUSWAVE_SIMULATE_CHAIN: "1",
    NEXUSWAVE_SIMULATE_AUTOMATION: "1",
    // Every page of a test comes from one address: the request limit of the server is left out.
    NEXUSWAVE_RATE_LIMIT_PER_MINUTE: "0",
    NEXUSWAVE_UPDATE_SIMULATE: "1", NEXUSWAVE_UPDATE: "", NEXUSWAVE_MQTT_URL: "", ...extra,
  });
  start("dist/web.mjs", {
    NEXUSWAVE_WEB_HOST: "127.0.0.1", NEXUSWAVE_WEB_PORT: String(webPort), NEXUSWAVE_WEB_CERT: cert, NEXUSWAVE_WEB_KEY: key,
    NEXUSWAVE_WEB_ROOT: join(studio, "dist"), NEXUSWAVE_WEB_UPSTREAM: `http://127.0.0.1:${apiPort}`, NEXUSWAVE_WEB_SOURCE: "127.0.0.2",
  });
  // The front answers for the server, so one question waits for both. The certificate is this run's own.
  const end = Date.now() + 30_000;
  for (;;) {
    const ready = await fetch(`http://127.0.0.1:${apiPort}/healthz`).then((response) => response.ok, () => false)
      && await listening(webPort);
    if (ready) break;
    if (Date.now() > end || children.some((child) => child.exitCode !== null)) {
      await stop();
      throw new Error(`the server did not start:\n${log.join("")}`);
    }
    await new Promise((done) => setTimeout(done, 100));
  }
  return { url: `https://127.0.0.1:${webPort}`, apiUrl: `http://127.0.0.1:${apiPort}`, adminToken, stop };
}

/** True when something accepts connections on the port. */
const listening = (port: number): Promise<boolean> =>
  import("node:net").then(({ connect }) => new Promise((done) => {
    const socket = connect(port, "127.0.0.1", () => {
      socket.destroy();
      done(true);
    }).on("error", () => done(false));
  }));

/** The one-time code of a base32 secret, as an authenticator application computes it. */
export function totp(secret: string, offsetSteps = 0): string {
  let bits = "";
  for (const letter of secret) bits += "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(letter).toString(2).padStart(5, "0");
  const bytes = Buffer.from((bits.match(/.{8}/g) ?? []).map((byte) => Number.parseInt(byte, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + offsetSteps));
  const mac = createHmac("sha1", bytes).update(counter).digest();
  const offset = mac[mac.length - 1]! & 15;
  return String((mac.readUInt32BE(offset) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}
