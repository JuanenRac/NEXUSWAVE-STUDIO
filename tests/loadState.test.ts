// NEXUSWAVE-STUDIO - tests of the states a request can be shown in, with fake answers and no network.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, fetchChain, fetchNodes } from "../src/api/client";
import { LANGUAGES } from "../src/locales/index";
import { failureState, STATE_TEXT } from "../src/loadState";

/** The state the console would show after a request that ends the way the fake does. */
async function stateAfter(run: () => Promise<unknown>): Promise<string> {
  try {
    await run();
    return "ready";
  } catch (failure) {
    return failureState(failure);
  }
}

test("an answer with an error status is a server error, whatever the status", async () => {
  for (const status of [400, 401, 404, 500, 503, 599]) {
    assert.equal(await stateAfter(() => fetchChain(async () => new Response("{}", { status }))), "error", String(status));
    assert.equal(await stateAfter(() => fetchNodes(async () => new Response("{}", { status }))), "error", String(status));
  }
});

test("no answer at all is offline: refused connection, timeout and abort", async () => {
  const failures = [new TypeError("fetch failed"), new DOMException("timed out", "TimeoutError"), new DOMException("aborted", "AbortError")];
  for (const failure of failures) {
    const fake = async (): Promise<Response> => {
      throw failure;
    };
    assert.equal(await stateAfter(() => fetchChain(fake)), "offline", failure.name);
    assert.equal(await stateAfter(() => fetchNodes(fake)), "offline", failure.name);
  }
});

test("things that are not errors of the client are offline too", () => {
  for (const failure of [undefined, null, "boom", 0, NaN, {}, { status: 500, code: "x" }]) {
    assert.equal(failureState(failure), "offline");
  }
  assert.equal(failureState(new ApiError(0, "unknown")), "error");
});

test("a broken body with an error status keeps the status and is not taken for a good answer", async () => {
  const bodies = ["", "not json", "null", "[]", '{"error": 7}', '{"error": null}', '{"error": {"a": 1}}'];
  for (const body of bodies) {
    await assert.rejects(
      fetchChain(async () => new Response(body, { status: 502 })),
      (failure: unknown) => failure instanceof ApiError && failure.status === 502 && failure.code === "unknown",
      body,
    );
  }
});

test("a good status with a body that cannot be used is not a server error: it is an answer without nodes or a failure of reading", async () => {
  for (const body of ["null", "[]", "42", '"text"', "{}", '{"nodes": null}']) {
    assert.deepEqual((await fetchChain(async () => new Response(body))).nodes, [], body);
    assert.deepEqual(await fetchNodes(async () => new Response(body)), [], body);
  }
  assert.equal(await stateAfter(() => fetchChain(async () => new Response("<html>"))), "offline");
});

test("a value that JSON cannot carry (NaN, infinity) arrives as null and the node is dropped", async () => {
  const text = '{"simulated": false, "nodes": [{"node_id": "a", "level_dbfs": null, "clock_drift_ppm": 0, "rtp": {"received": 1, "lost": 0, "reordered": 0}, "peak_limiter": {"enabled": true, "active": false}, "rds": {"pi": "C201", "ps": ""}, "updated_ms": 1}]}';
  assert.deepEqual((await fetchChain(async () => new Response(text))).nodes, []);
  const drift = JSON.stringify({ simulated: false, nodes: [{ node_id: "a", level_dbfs: -3, clock_drift_ppm: Number.POSITIVE_INFINITY, rtp: { received: 1, lost: 0, reordered: 0 }, peak_limiter: { enabled: true, active: false }, rds: { pi: "C201", ps: "" }, updated_ms: 1 }] });
  assert.deepEqual((await fetchChain(async () => new Response(drift))).nodes, []);
});

test("the limits of the counters and of the level: zero is valid, one past is not", async () => {
  const make = (patch: Record<string, unknown>) =>
    JSON.stringify({ simulated: false, nodes: [{ node_id: "a", level_dbfs: 0, clock_drift_ppm: 0, rtp: { received: 0, lost: 0, reordered: 0 }, peak_limiter: { enabled: false, active: false }, rds: { pi: "0000", ps: "12345678" }, updated_ms: 0, ...patch }] });
  assert.equal((await fetchChain(async () => new Response(make({})))).nodes.length, 1);
  assert.equal((await fetchChain(async () => new Response(make({ level_dbfs: 0.001 })))).nodes.length, 0);
  assert.equal((await fetchChain(async () => new Response(make({ updated_ms: -1 })))).nodes.length, 0);
  assert.equal((await fetchChain(async () => new Response(make({ rds: { pi: "0000", ps: "123456789" } })))).nodes.length, 0);
  assert.equal((await fetchChain(async () => new Response(make({ rds: { pi: "c201", ps: "" } })))).nodes.length, 0);
});

test("every state that is not ready has its own text, with content, in the eight languages", () => {
  for (const [language, texts] of Object.entries(LANGUAGES)) {
    const shown = Object.values(STATE_TEXT).map((key) => (texts as Record<string, string | undefined>)[key]);
    assert.ok(shown.every((text) => text !== undefined && text.length > 0), language);
    assert.equal(new Set(shown).size, shown.length, language);
  }
});
