// NEXUSWAVE-STUDIO - the transmitter node: the order by hand, holds and reasons in words, the silence log and the texts.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCommands } from "../src/api/commands";
import { parseLog, silenceLogSetting } from "../src/api/emission";
import { parseHistory } from "../src/api/history";
import { canOrder, sendPower, type PowerStatus } from "../src/api/power";
import { LANGUAGES, type Language } from "../src/locales/index";
import { silenceCsv } from "../src/views/emissionFormat";
import { silenceTexts } from "../src/views/silenceText";
import { holdNow, latestFigures, limitedText, orderText, powerFailure } from "../src/views/transmitterFormat";
import { transmitterText, transmitterTexts } from "../src/views/transmitterText";

const t = transmitterText("en");
const status: PowerStatus = {
  programme: { enabled: false, max_w: 0, default_w: 0, ramp_s: 0, slots: [], override: null, mute: false, send: false },
  level_w: null, reason: null, next: null, clock_ok: true, simulated: true, node: null, order: null, changes: [],
};
const report = { reported_ms: 1, simulated: true, power_w: 0, setpoint_w: 10, max_w: 300, fault: false, interlock_open: false, muted: false, stale: false };

test("a setpoint goes by POST with the token, and a refusal is told in words", async () => {
  const calls: [string, string | undefined, string | undefined][] = [];
  const fetcher = (async (url: string, init: RequestInit) => {
    calls.push([url, init.method, init.body as string]);
    return new Response(JSON.stringify({ request_id: "a", node_id: "tx-1", name: "transmitter.power.set", status: "sent", sent_ms: 1, actor: "boss" }), { status: 202 });
  }) as unknown as typeof fetch;
  const order = await sendPower("tx 1", 25, "session", fetcher);
  assert.deepEqual(calls, [["/api/v1/nodes/tx%201/power", "POST", "{\"power_w\":25}"]]);
  assert.equal(parseCommands({ commands: [order] }).length, 1);
  for (const [code, text] of [["no_broker", t("errNoBroker")], ["timetable", t("byTimetable")], ["interlock", `${t("held")}: ${t("holdInterlock")}`]] as const) {
    const refuse = (async () => new Response(JSON.stringify({ error: code }), { status: 409 })) as unknown as typeof fetch;
    await assert.rejects(sendPower("tx-1", 5, "session", refuse), (failure) => powerFailure(failure, t) === text);
  }
});

test("the answer of a node names what to enable, and an unknown reason is shown as it came", () => {
  assert.match(orderText("rejected", "power_control_off", t), /set power_control 1/);
  assert.match(orderText("rejected", "no_node_maximum", t), /set max_power_w/);
  assert.match(orderText("rejected", "no_transmitter_adapter", t), /sim normal/);
  assert.equal(orderText("done", "something_new", t), `${t("stDone")}: something_new`);
});

test("a limited power is told with both figures, and a silent node holds nothing", () => {
  assert.equal(limitedText({ requested_w: 500, max_w: 300 }, t), `${t("limited_to_node_maximum")}: 500 W \u2192 300 W`);
  assert.equal(holdNow({ ...status, node: { ...report, interlock_open: true, stale: true } }), null);
});

test("a fault, the interlock and mute are shown, and an older server offers no orders", () => {
  assert.equal(holdNow(status), null);
  assert.equal(holdNow({ ...status, reason: "mute" }), "mute");
  assert.equal(holdNow({ ...status, reason: "slot", node: report }), null);
  assert.equal(holdNow({ ...status, node: { ...report, muted: true, interlock_open: true } }), "interlock");
  assert.equal(holdNow({ ...status, node: { ...report, fault: true, interlock_open: true } }), "fault");
  assert.equal(canOrder(status), true);
  assert.equal(canOrder({ ...status, programme: { ...status.programme, send: undefined, mute: undefined } }), false);
});

test("the last figures of a transmitter come from its history", () => {
  const point = { t_ms: 1, min: 98, mean: 98, max: 98, count: 1, simulated: true };
  const data = parseHistory({ node_id: "tx-1", from_ms: 0, to_ms: 2, step_ms: 10, series: [{ kind: "transmitter", metric: "frequency_mhz", simulated: true, points: [point] }] });
  assert.deepEqual(latestFigures(data), { frequency_mhz: 98 });
  assert.deepEqual(latestFigures(null), {});
});

test("the silences are read from the emission log, saved as CSV, and their recording switched", async () => {
  const entry = { sequence: 1, node_id: "tx-1", start_ms: 0, end_ms: 5000, interrupted: false, simulated: true };
  assert.deepEqual(parseLog({ entries: [], silences: [entry, { ...entry, node_id: 2 }] }).silences, [entry]);
  assert.equal(parseLog({ entries: [] }).silences, null);
  assert.equal(silenceCsv([entry]), "start,end,seconds,node_id,interrupted,simulated\n1970-01-01T00:00:00.000Z,1970-01-01T00:00:05.000Z,5,tx-1,false,true\n");
  const sent: [string | undefined, string | undefined][] = [];
  const fetcher = (async (_url: string, init: RequestInit) => {
    sent.push([init.method, init.body as string | undefined]);
    return new Response(JSON.stringify({ silence_log: false }));
  }) as unknown as typeof fetch;
  assert.equal(await silenceLogSetting("x", undefined, fetcher), false);
  await silenceLogSetting("x", false, fetcher);
  assert.deepEqual(sent, [[undefined, undefined], ["PUT", "{\"silence_log\":false}"]]);
});

test("every language has every text", () => {
  for (const language of Object.keys(LANGUAGES) as Language[]) {
    for (const value of [...Object.values(transmitterTexts(language)), ...Object.values(silenceTexts(language))]) assert.ok(value.length > 0, language);
  }
});
