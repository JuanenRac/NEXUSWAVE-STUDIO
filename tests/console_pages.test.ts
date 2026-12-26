// NEXUSWAVE-STUDIO - tests of the node cards, the reason codes, the alarm history, the server figures and the station languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Alarm, HistoryEntry } from "../src/api/alarms";
import { LANGUAGES, type Language } from "../src/locales/index";
import stationLanguages from "../src/rds/stationLanguages.json";
import reasons from "../src/redundancy/reasons.json";
import { filterHistory, historyCsv, readingOf } from "../src/views/alarmFormat";
import { CONSOLE_TEXTS } from "../src/views/consoleText";
import { heardAgo, sortNodes } from "../src/views/nodeCards";
import { describeReason, reasonText } from "../src/views/reasonText";
import { filterLog, usedShare } from "../src/views/systemFormat";

const languages = Object.keys(LANGUAGES) as Language[];

test("the new texts are complete in the eight languages", () => {
  for (const language of languages) {
    assert.deepEqual(Object.keys(CONSOLE_TEXTS[language]), Object.keys(CONSOLE_TEXTS.en), language);
    assert.ok(Object.values(CONSOLE_TEXTS[language]).every((text) => text.length > 0), language);
  }
});

test("nodes that need a look come first", () => {
  const node = (node_id: string, online: boolean) => ({ node_id, online, last_message: "state.heartbeat" });
  const alarm = { node_id: "c", code: "level_silence", severity: "critical", acknowledged: false, since_ms: 1 } as Alarm;
  assert.deepEqual(sortNodes([node("a", true), node("b", false), node("c", true)], [alarm]).map((item) => item.node_id), ["b", "c", "a"]);
});

test("the time since a node was heard is said in the language of the screen", () => {
  assert.equal(heardAgo(undefined, 10, "en"), null);
  assert.equal(heardAgo(1000, 13_000, "en"), "12 seconds ago");
  assert.equal(heardAgo(0, 7_200_000, "en"), "2 hours ago");
  assert.equal(heardAgo(5000, 1000, "en"), "0 seconds ago");
  for (const language of languages) assert.ok((heardAgo(0, 90_000_000, language) ?? "").length > 0, language);
});

test("every reason code has a text in the eight languages and an unknown one is left as it is", () => {
  for (const [code, entry] of Object.entries(reasons)) {
    assert.deepEqual(Object.keys(entry).sort(), [...languages].sort(), code);
  }
  assert.equal(reasonText("link_lost", "es"), "Enlace perdido");
  assert.equal(reasonText("toString", "es"), "toString");
  assert.equal(describeReason("failed,link_lost", "en"), "Failed, Link lost");
  assert.equal(describeReason("", "en"), "");
});

test("the history is filtered, keeps how long an alarm lasted and leaves no formula in the CSV", () => {
  const entry = (kind: HistoryEntry["kind"], at_ms: number, node_id = "mpx-1", actor?: string): HistoryEntry =>
    ({ node_id, code: "level_silence", severity: "critical", kind, at_ms, ...(actor === undefined ? {} : { actor }) });
  const history = [entry("cleared", 61_000), entry("acknowledged", 2000, "mpx-1", "=HYPERLINK(1),x"), entry("raised", 1000), entry("raised", 1, "rds-1")];
  assert.equal(filterHistory(history, "rds-1", "").length, 1);
  assert.equal(filterHistory(history, "", "info").length, 0);
  const csv = historyCsv(history, filterHistory(history, "mpx-1", "critical")).split("\r\n");
  assert.equal(csv.length, 5);
  assert.equal(csv[1], "1970-01-01T00:01:01.000Z,mpx-1,level_silence,critical,cleared,,60");
  assert.ok(csv[2].includes(`"'=HYPERLINK(1),x"`));
});

test("both forms of the simulated mark are read", () => {
  assert.deepEqual(readingOf("no packets on path b (simulated)"), { reading: "no packets on path b", simulated: true });
  assert.deepEqual(readingOf("level_dbfs -70 [simulated]"), { reading: "level_dbfs -70", simulated: true });
});

test("a part used is only said when the figures make sense, and the log is filtered by level and words", () => {
  assert.deepEqual(usedShare(100, 5), { percent: 95, high: true });
  assert.deepEqual(usedShare(100, 80), { percent: 20, high: false });
  for (const [total, free] of [[0, 0], [10, 20], [10, -1], [null, 1], [1, null]] as const) assert.equal(usedShare(total, free), null);
  const lines = ["t1 info Server started", "t2 warn disk is Low", "t3 error broker lost"];
  assert.deepEqual(filterLog(lines, "warn", ""), [lines[1]]);
  assert.deepEqual(filterLog(lines, "", "LOW"), [lines[1]]);
  assert.equal(filterLog(lines, "", "  ").length, 3);
});

test("the station languages have their own names and end with Japanese and Chinese, which RDS cannot write", () => {
  assert.ok(stationLanguages.some((item) => item.code === "pt-PT" && item.name === "Português"));
  assert.ok(stationLanguages.every((item) => item.name.length > 0));
  assert.deepEqual(stationLanguages.filter((item) => !item.in_rds).map((item) => item.code), ["ja", "zh"]);
});
