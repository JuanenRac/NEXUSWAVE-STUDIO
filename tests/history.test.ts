// NEXUSWAVE-STUDIO - history of readings: what is taken from the server, the geometry of the charts and the texts.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchHistory, fetchHistoryIndex, parseHistory, parseIndex, type HistoryPoint } from "../src/api/history";
import { HEIGHT, nearest, paths, rangeOf, runs, summary, toCsv, WIDTH } from "../src/views/historyChart";
import { HISTORY_TEXTS, metricName } from "../src/views/historyText";

const point = (t_ms: number, mean: number, extra: Partial<HistoryPoint> = {}): HistoryPoint => ({ t_ms, min: mean, mean, max: mean, count: 1, simulated: false, ...extra });
const body = { node_id: "mpx-1", from_ms: 0, to_ms: 100_000, step_ms: 10_000, series: [{ kind: "mpx", metric: "pilot_percent", simulated: false, points: [point(0, 9, { simulated: true })] }] };

test("only what follows the contract is taken, and a simulated point marks its series", () => {
  assert.deepEqual(parseIndex({ retention_hours: 24, step_s: 10, series: [{ node_id: "b" }, { node_id: "a" }, { node_id: "b" }, 3] }).nodes, ["a", "b"]);
  assert.deepEqual(parseIndex(null), { retention_hours: 0, step_s: 0, nodes: [] });
  assert.equal(parseHistory({}), null);
  const found = parseHistory({ ...body, series: [...body.series, { kind: "other", metric: "a", points: [] }, { kind: "mpx", metric: "b", points: [{ t_ms: "1" }] }] });
  assert.deepEqual(found?.series.map((series) => [series.metric, series.simulated, series.points.length]), [["pilot_percent", true, 1], ["b", false, 0]]);
});

test("the calls carry the token and the range, and a node the server keeps nothing of is no error", async () => {
  const sent: [string, string | undefined][] = [];
  const fetcher = (async (path: string, init?: RequestInit) => {
    sent.push([path, (init?.headers as Record<string, string> | undefined)?.authorization]);
    return path.includes("/nobody") ? new Response("{}", { status: 404 }) : new Response(JSON.stringify(body));
  }) as typeof fetch;
  await fetchHistoryIndex(fetcher, "secret-of-a-test");
  await fetchHistory("mpx-1", 1000, fetcher, null, 5000);
  assert.equal(await fetchHistory("nobody", 1000, fetcher, null, 5000), null);
  assert.deepEqual(sent.slice(0, 2), [["/api/v1/history", "Bearer secret-of-a-test"], ["/api/v1/history/mpx-1?from_ms=4000&to_ms=5000&max_points=300", undefined]]);
  const failing = (async () => new Response("{}", { status: 500 })) as typeof fetch;
  await assert.rejects(fetchHistory("mpx-1", 1000, failing));
});

test("a hole in time breaks the line, and a slow node is not full of holes", () => {
  assert.equal(runs([point(0, 1), point(10_000, 1), point(200_000, 1), point(210_000, 1)], 10_000).length, 2);
  assert.equal(runs([point(0, 1), point(60_000, 1), point(120_000, 1)], 10_000).length, 1);
  assert.deepEqual(runs([], 10_000), []);
});

test("the chart stays inside its box and a flat or lone series can be seen", () => {
  assert.deepEqual(rangeOf([point(0, 50)]), { low: 47.5, high: 52.5 });
  assert.equal(rangeOf([point(0, 0), point(1, 3000)]).low, 0);
  assert.match(paths([point(0, 50)], 0, 100_000, 10_000).line, /^M30 60h0$/);
  const drawn = paths([point(0, 1), point(10_000, 3), point(95_000, -2)], 0, 100_000, 10_000);
  const numbers = [...`${drawn.line}${drawn.band}`.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)];
  assert.ok(numbers.length > 0 && numbers.every(([, x, y]) => Number(x) >= 0 && Number(x) <= WIDTH && Number(y) >= 0 && Number(y) <= HEIGHT));
});

test("the summary weighs the mean by the readings and the pointer finds the closest point", () => {
  const points = [point(0, 10, { min: 8, count: 3 }), point(10_000, 20, { max: 25 })];
  assert.deepEqual(summary(points), { min: 8, mean: 12.5, max: 25, last: 20 });
  assert.equal(summary([]), null);
  assert.equal(nearest(points, 0.9, 0, 20_000, 10_000)?.mean, 20);
  assert.equal(nearest([], 0.5, 0, 1, 1), null);
});

test("the CSV has one row per point with its simulated mark", () => {
  const rows = toCsv(parseHistory(body)!).trim().split("\n");
  assert.deepEqual(rows, ["node_id,kind,metric,time,min,mean,max,count,simulated", "mpx-1,mpx,pilot_percent,1970-01-01T00:00:00.000Z,9,9,9,1,true"]);
});

test("every language has every text, and an unknown reading keeps its own name", () => {
  const keys = Object.keys(HISTORY_TEXTS.en).sort();
  assert.equal(Object.keys(HISTORY_TEXTS).length, 8);
  for (const texts of Object.values(HISTORY_TEXTS)) {
    assert.deepEqual(Object.keys(texts).sort(), keys);
    assert.ok(Object.values(texts).every((text) => text.length > 0));
  }
  assert.equal(metricName(HISTORY_TEXTS.es, "temperature"), "Temperatura (\u00b0C)");
  assert.equal(metricName(HISTORY_TEXTS.es, "something_new"), "something_new");
  assert.equal(metricName(HISTORY_TEXTS.es, "constructor"), "constructor");
});
