// NEXUSWAVE-STUDIO - random and damaged input from a fixed seed, to everything that reads what a server or a file says.
// NEXUSWAVE_TEST_SEED repeats a run with another one.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { parseAccounts, parseAudit, parseRecoveryCodes, parseSession } from "../src/api/accounts";
import { parseAlarms } from "../src/api/alarms";
import { parseChain, parseNodes } from "../src/api/client";
import { parseLogLines, parseSummary } from "../src/api/system";
import { parsePlan, parseStatus, signatureHeader } from "../src/api/update";
import { DEFAULTS, emptyForm, NETWORK_DEFAULTS, parse, psFrames, serialize, validate } from "../src/rds/config";

const SEED = Number(process.env.NEXUSWAVE_TEST_SEED ?? 20_190);

/** mulberry32: the same numbers for the same seed. */
function random(seed: number) {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
  const below = (limit: number): number => Math.floor(next() * limit);
  const pick = <T>(items: readonly T[]): T => items[below(items.length)];
  return { next, below, pick };
}

const WORDS = [
  "", " ", "a", "0", "1", "-5", "999", "static", "scroll", "C201", "87.6", "87.6,107.9", "87.6>88.0", "__proto__", "constructor", "=", "eon.pi",
  "ñ€", "\u0000", "x".repeat(70), "critical", "raised", "admin",
];
const KEYS = [
  "nodes", "node_id", "online", "active", "history", "code", "severity", "kind", "users", "entries", "role", "token", "name", "lines", "text",
  "level", "at", "plan", "job", "history", "components", "sources", "rtp", "rds", "system", "health", "memory", "disk", "load",
  "recovery_codes", "acknowledged", "since_ms", "at_ms", "__proto__", "toString",
];

function anything(r: ReturnType<typeof random>, depth = 0): unknown {
  switch (r.below(depth > 2 ? 5 : 7)) {
    case 0: return null;
    case 1: return r.next() < 0.5;
    case 2: return r.pick([0, 1, -1, 1.5, 2 ** 53, 1e308]);
    case 3:
    case 4: return r.pick(WORDS);
    case 5: return Array.from({ length: r.below(4) }, () => anything(r, depth + 1));
    default: return Object.fromEntries(Array.from({ length: r.below(8) }, () => [r.pick(KEYS), anything(r, depth + 1)]));
  }
}

test(`the answers of a server are read without an error whatever they hold (seed ${SEED})`, () => {
  const r = random(SEED);
  const parsers = [
    parseNodes, parseChain, parseAlarms, parseSession, parseAccounts, parseAudit, parseRecoveryCodes, parseSummary, parseLogLines, parsePlan, parseStatus,
  ];
  for (let index = 0; index < 4000; index += 1) {
    const body = anything(r);
    for (const parser of parsers) assert.doesNotThrow(() => parser(body), `${parser.name} ${JSON.stringify(body)}`);
    signatureHeader(JSON.stringify(body) ?? r.pick(WORDS));
  }
});

test(`a damaged RDS file is refused or read into settings that can be written again (seed ${SEED})`, () => {
  const r = random(SEED + 1);
  const keys = [...Object.keys(DEFAULTS), ...Object.keys(NETWORK_DEFAULTS).map((key) => `eon.${key}`), "other", "eon.__proto__", "__proto__"];
  let accepted = 0;
  const whole = emptyForm();
  whole.fields.pi = "C201";
  for (let index = 0; index < 4000; index += 1) {
    // An empty form has no PI and is never saved: start from one that can be.
    const lines = serialize(whole).split("\n");
    for (let change = r.below(4); change >= 0; change -= 1) {
      const at = 1 + r.below(lines.length - 1);
      // Mostly another value for a key that is there, sometimes a line that is added or put in place of one.
      if (r.next() < 0.85) lines[at] = `${lines[at].split("=")[0]}=${r.pick(WORDS)}`;
      else lines.splice(at, r.below(2), `${r.pick(keys)}${r.pick(["=", "=", ""])}${r.pick(WORDS)}`);
    }
    const read = parse(lines.join("\n"));
    if (!read.ok) continue;
    accepted += 1;
    assert.doesNotThrow(() => validate(read.form));
    for (const frame of psFrames(read.form)) assert.equal([...frame].length, 8, frame);
    assert.deepEqual(parse(serialize(read.form)), read, lines.join("\n"));
  }
  assert.ok(accepted > 100, `only ${accepted} files were accepted: the test reaches too little`);
});
