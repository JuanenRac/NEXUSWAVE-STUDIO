// NEXUSWAVE-STUDIO - the emission log and the storage of the history: what is taken from the server, the CSV and the texts.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchEmission, parseLog, type Entry } from "../src/api/emission";
import { parseRetention, saveRetention } from "../src/api/retention";
import { clock, emissionCsv } from "../src/views/emissionFormat";
import { EMISSION_TEXTS } from "../src/views/emissionText";
import { RETENTION_TEXTS } from "../src/views/retentionText";

const entry: Entry = {
  sequence: 1, start_ms: 0, end_ms: 65_000, source: "program", source_name: "Program", profile: "day", profile_name: "Day",
  reason: "default", interrupted: false, simulated: true,
};
const retention = {
  retention_hours: 24, default_hours: 24, max_hours: 100, limited_by: "disk", step_s: 10, used_bytes: 5, bytes_per_hour: 6,
  disk_free_bytes: null, kept: true,
};

test("only periods that follow the contract are taken, and a simulated one marks the log", () => {
  const found = parseLog({ available: true, simulated: false, entries: [entry, { ...entry, reason: "other" }, { ...entry, start_ms: "0" }, 3] });
  assert.deepEqual([found.available, found.simulated, found.entries.length], [true, true, 1]);
  assert.deepEqual(parseLog(null), { available: false, simulated: false, entries: [], silences: null, warnings: null });
});

test("the calls ask for the range with the token, and a change sends only the hours", async () => {
  const sent: [string, string | undefined, string | undefined][] = [];
  const fetcher = (async (path: string, init?: RequestInit) => {
    sent.push([path, (init?.headers as Record<string, string> | undefined)?.authorization, init?.body as string | undefined]);
    return new Response(JSON.stringify(path.includes("emission") ? { available: true, entries: [] } : retention));
  }) as typeof fetch;
  await fetchEmission(1000, fetcher, "token-of-a-test", 5000);
  await fetchEmission(null, fetcher, null, 5000);
  await saveRetention(48, "token-of-a-test", fetcher);
  assert.deepEqual(sent, [
    ["/api/v1/emission?limit=500&from_ms=4000", "Bearer token-of-a-test", undefined],
    ["/api/v1/emission?limit=500", undefined, undefined],
    ["/api/v1/history-settings", "Bearer token-of-a-test", '{"retention_hours":48}'],
  ]);
});

test("a storage answer that is not the contract is not shown", () => {
  assert.equal(parseRetention(retention)?.max_hours, 100);
  for (const bad of [null, {}, { ...retention, limited_by: "moon" }, { ...retention, max_hours: -1 }, { ...retention, disk_free_bytes: "1" }]) {
    assert.equal(parseRetention(bad), null);
  }
});

test("the CSV keeps names typed by people as text and never as a formula", () => {
  const rows = emissionCsv([entry, { ...entry, source_name: '=1+1,"x"', by: "@boss", end_ms: undefined }]).trim().split("\n");
  assert.equal(rows[1], "1970-01-01T00:00:00.000Z,1970-01-01T00:01:05.000Z,65,program,Program,day,Day,default,,false,true");
  assert.equal(rows[2], "1970-01-01T00:00:00.000Z,,,program,\"'=1+1,\"\"x\"\"\",day,Day,default,'@boss,false,true");
  assert.equal(clock(3_725_000), "1:02:05");
});

test("the eight languages have every text of both pages", () => {
  for (const texts of [EMISSION_TEXTS, RETENTION_TEXTS]) {
    assert.equal(Object.keys(texts).length, 8);
    for (const [language, words] of Object.entries(texts)) {
      assert.deepEqual(Object.keys(words), Object.keys(texts.en), language);
      for (const word of Object.values(words)) assert.ok(String(word).length > 0, language);
    }
  }
  for (const words of Object.values(RETENTION_TEXTS)) assert.ok(words.hours.includes("{n}"));
});
