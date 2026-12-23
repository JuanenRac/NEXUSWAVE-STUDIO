// NEXUSWAVE-STUDIO - tests of the data of the main and backup chain and node order panels.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../src/api/client";
import { fetchCommands, ORDERS, ordersFor, parseCommands, sendOrder, sendRds } from "../src/api/commands";
import { fetchRedundancy, parseChains, parseEvents, releaseChain, selectLeg, unlockChain } from "../src/api/redundancy";
import { orderFailure } from "../src/views/operationFormat";
import { OPERATION_TEXTS } from "../src/views/operationText";

const leg = { leg: "main", health: "ok", usable: true, reasons: [] };
const chain = { chain_id: "program-sim", active: "main", mode: "automatic", locks: [], term: 0, time_ms: 1, legs: [leg] };
const event = { chain_id: "program-sim", sequence: 1, time_ms: 1, kind: "switch", reason: "link_lost", leg: "backup" };
const command = { request_id: "r1", node_id: "mpx-1", name: "identify", status: "sent", sent_ms: 1, updated_ms: 1, expires_ms: 2, actor: "eva" };

test("only chains, events and orders that follow the contract are shown", () => {
  const read = parseChains({ simulated: true, chains: [chain, { ...chain, active: "third" }, { ...chain, chain_id: "../x" }, { ...chain, legs: [{}] }] });
  assert.equal(read.simulated, true);
  assert.deepEqual(read.chains.map((item) => item.chain_id), ["program-sim"]);
  assert.deepEqual(parseChains(null), { simulated: false, chains: [] });
  assert.equal(parseEvents({ events: [event, { ...event, kind: "other" }, 4] }).length, 1);
  assert.equal(parseCommands({ commands: [command, { ...command, status: "lost" }, { ...command, name: "erase" }] }).length, 1);
  assert.deepEqual(parseCommands(null), []);
});

test("the chains are read with their events, and the orders name the chain and the leg", async () => {
  const asked: [string, string, string, unknown][] = [];
  const fetcher = async (path: unknown, init?: RequestInit) => {
    const headers = init?.headers as Record<string, string>;
    asked.push([init?.method ?? "GET", String(path), headers.authorization ?? "", init?.body === undefined ? null : JSON.parse(String(init.body))]);
    const answer = String(path).endsWith("/events") ? { events: [event] } : { simulated: true, chains: [chain] };
    return new Response(JSON.stringify(answer));
  };
  const read = await fetchRedundancy(fetcher, "t");
  assert.equal(read.chains[0].events.length, 1);
  await selectLeg("program-sim", "backup", "t", fetcher);
  await releaseChain("program-sim", "t", fetcher);
  await unlockChain("program-sim", "t", fetcher);
  assert.deepEqual(asked.map(([method, path]) => `${method} ${path}`), [
    "GET /api/v1/redundancy", "GET /api/v1/redundancy/program-sim/events", "POST /api/v1/redundancy/program-sim/override",
    "POST /api/v1/redundancy/program-sim/release", "POST /api/v1/redundancy/program-sim/unlock",
  ]);
  assert.ok(asked.every(([, , authorization]) => authorization === "Bearer t"));
  assert.deepEqual(asked[2][3], { leg: "backup" });
});

test("an operator is not offered to restart a node, an administrator and a technician are", () => {
  assert.deepEqual(ordersFor("operator"), ["identify", "transmitter.stop"]);
  for (const role of ["admin", "technician"]) assert.deepEqual(ordersFor(role), ORDERS);
});

test("an order is sent without a confirmation of RF, and starting a transmitter is not among them", async () => {
  assert.ok(!(ORDERS as readonly string[]).includes("transmitter.start"));
  const sent: [string, unknown][] = [];
  const fetcher = async (path: unknown, init?: RequestInit) => {
    sent.push([String(path), init?.body === undefined ? null : JSON.parse(String(init.body))]);
    return new Response(JSON.stringify(init?.body === undefined ? { commands: [command] } : command), { status: init?.body === undefined ? 200 : 202 });
  };
  await sendOrder("mpx-1", "transmitter.stop", "t", fetcher);
  assert.deepEqual(sent[0], ["/api/v1/nodes/mpx-1/commands", { name: "transmitter.stop" }]);
  assert.equal((await fetchCommands("t", fetcher))[0].actor, "eva");
});

test("the RDS settings go to the route of the node and come back as an order of the list", async () => {
  const sent: unknown[][] = [];
  await sendRds("rds-1", "nexuswave-rds=1\npi=C201\n", "t", async (path, init) => {
    sent.push([String(path), JSON.parse(String(init?.body))]);
    return new Response("{}", { status: 202 });
  });
  assert.deepEqual(sent, [["/api/v1/nodes/rds-1/rds", { settings: "nexuswave-rds=1\npi=C201\n" }]]);
  assert.equal(parseCommands({ commands: [{ ...command, name: "rds.apply" }] }).length, 1);
});

test("a refused order says why", async () => {
  const refused = (status: number, error: string) => async () => new Response(JSON.stringify({ error }), { status });
  const texts = OPERATION_TEXTS.en;
  for (const [status, error, text] of [
    [503, "no_broker", texts.noBroker], [409, "busy", texts.busy], [403, "forbidden", texts.denied], [400, "rejected", texts.notDone],
  ] as const) {
    const failure = await sendOrder("mpx-1", "identify", "t", refused(status, error)).then(() => null, (given: unknown) => given);
    assert.ok(failure instanceof ApiError && failure.code === error);
    assert.equal(orderFailure(failure, texts), text);
  }
  assert.equal(orderFailure(new TypeError("offline"), texts), texts.notDone);
});

test("every language has every text of the two panels", () => {
  const keys = Object.keys(OPERATION_TEXTS.en).sort();
  for (const texts of Object.values(OPERATION_TEXTS)) {
    assert.deepEqual(Object.keys(texts).sort(), keys);
    assert.ok(Object.values(texts).every((text) => text.trim() !== ""));
  }
});
