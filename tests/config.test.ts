// NEXUSWAVE-STUDIO - tests of the settings file and of the typed errors of the client.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, fetchChain, fetchNodes } from "../src/api/client";
import { refreshInterval } from "../src/config";

test("the refresh interval of the file is used and never goes under its minimum", () => {
  assert.equal(refreshInterval({ refreshMs: 5000, minRefreshMs: 1000 }), 5000);
  assert.equal(refreshInterval({ refreshMs: 200, minRefreshMs: 1000 }), 1000);
  assert.equal(refreshInterval({ refreshMs: 2500.4, minRefreshMs: 1000 }), 2500);
});

test("a bad value in the file falls back to the minimum", () => {
  assert.equal(refreshInterval({ refreshMs: "fast", minRefreshMs: 1500 }), 1500);
  assert.equal(refreshInterval({ refreshMs: Number.NaN, minRefreshMs: 1500 }), 1500);
  assert.equal(refreshInterval({}), 1000);
  assert.equal(refreshInterval({ refreshMs: 3000, minRefreshMs: -4 }), 3000);
});

test("the shipped settings are valid", () => {
  assert.ok(refreshInterval() >= 1000);
});

test("an error of the server carries its status and code", async () => {
  const refused = async () => new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 });
  await assert.rejects(fetchNodes(refused), (error: unknown) => error instanceof ApiError && error.status === 401 && error.code === "unauthorized");
  await assert.rejects(fetchChain(refused), (error: unknown) => error instanceof ApiError && error.code === "unauthorized");
});

test("an error without a readable code is reported as unknown", async () => {
  await assert.rejects(fetchChain(async () => new Response("<html>", { status: 502 })), (error: unknown) => error instanceof ApiError && error.status === 502 && error.code === "unknown");
  await assert.rejects(fetchNodes(async () => new Response("null", { status: 500 })), (error: unknown) => error instanceof ApiError && error.code === "unknown");
  await assert.rejects(fetchNodes(async () => new Response(JSON.stringify({ error: 7 }), { status: 500 })), (error: unknown) => error instanceof ApiError && error.code === "unknown");
});
