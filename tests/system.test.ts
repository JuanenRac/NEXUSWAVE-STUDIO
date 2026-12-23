// NEXUSWAVE-STUDIO - the system calls and texts, with fake answers and no network.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../src/api/client";
import { parseLogLines, parseSummary, SystemApi } from "../src/api/system";
import { duration, megabytes, SYSTEM_TEXTS, systemFailure } from "../src/views/systemText";

function fake(status: number, body: unknown) {
  const seen: { url: string; init: RequestInit }[] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    seen.push({ url, init });
    return new Response(JSON.stringify(body), { status });
  }) as unknown as typeof fetch;
  return { seen, api: new SystemApi("admin-word", fetcher) };
}

test("every call carries the token and goes to its route, and a restart is confirmed", async () => {
  const { seen, api } = fake(200, {});
  await api.summary();
  await api.logs();
  await api.diagnostics();
  await api.restart();
  assert.deepEqual(seen.map((call) => call.url), ["/api/v1/system", "/api/v1/system/logs?limit=500", "/api/v1/system/diagnostics", "/api/v1/system/restart"]);
  for (const call of seen) assert.equal((call.init.headers as Record<string, string>).authorization, "Bearer admin-word");
  assert.equal(seen[3].init.method, "POST");
  assert.deepEqual(JSON.parse(seen[3].init.body as string), { confirm: "restart" });
});

test("only what has the right kind is shown, and restart is off unless the server says so", () => {
  const summary = parseSummary({ system: { version: "1.2.3", uptime_s: "long", memory: { total: 10, free: 5 }, disk: null }, health: { mqtt: "off", restart: "yes" } });
  assert.equal(summary.version, "1.2.3");
  assert.equal(summary.uptimeS, null);
  assert.equal(summary.memoryFree, 5);
  assert.equal(summary.diskTotal, null);
  assert.equal(summary.restart, false);
  assert.equal(parseSummary(null).version, null);
  assert.deepEqual(parseLogLines({ lines: [{ at: "t", level: "info", text: "hello" }, 7] }), ["t info hello"]);
  assert.deepEqual(parseLogLines({}), []);
});

test("each answer has a sentence in the eight languages", async () => {
  const { api } = fake(403, { error: "restart_off" });
  await assert.rejects(api.restart(), (error: ApiError) => error.status === 403 && error.code === "restart_off");
  assert.equal(systemFailure(new ApiError(403, "restart_off")), "restartOff");
  assert.equal(systemFailure(new ApiError(500, "something")), "failed");
  assert.equal(systemFailure(new TypeError("no network")), "noServer");
  assert.equal(Object.keys(SYSTEM_TEXTS).length, 8);
  for (const [language, texts] of Object.entries(SYSTEM_TEXTS)) {
    assert.deepEqual(Object.keys(texts), Object.keys(SYSTEM_TEXTS.en), language);
    assert.ok(Object.values(texts).every((text) => text.length > 0), language);
  }
});

test("times and sizes are written short", () => {
  assert.equal(duration(59), "0m");
  assert.equal(duration(3600), "1h 0m");
  assert.equal(duration(90_061), "1d 1h 1m");
  assert.equal(megabytes(2 * 1_048_576), "2 MB");
});
