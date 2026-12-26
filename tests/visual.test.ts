// NEXUSWAVE-STUDIO - tests of the drawings: what they work out from the readings, their texts and what they draw.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ChainNode } from "../src/api/client";
import type { NetworkNode } from "../src/api/network";
import type { Chain } from "../src/api/redundancy";
import { TOPICS } from "../src/help/types";
import { LANGUAGES, type Language } from "../src/locales/index";
import { NETWORK_TEXTS } from "../src/views/networkText";
import { ICONS } from "../src/visual/Icon";
import { LegMap } from "../src/visual/LegMap";
import { dayBars, inputPeak, paletteOf, pathNode, ratio, segments, shares, stageTone, type TxReading } from "../src/visual/model";
import { Facts, Ring } from "../src/visual/parts";
import { PathMap } from "../src/visual/PathMap";
import { Cards, Strip } from "../src/visual/Periods";
import { VISUAL_TEXTS } from "../src/visual/text";
import { TOPIC_ICONS } from "../src/visual/topics";
import { Week } from "../src/visual/Week";

const languages = Object.keys(LANGUAGES) as Language[];
const node: ChainNode = {
  node_id: "a", level_dbfs: -9, clock_drift_ppm: 0, rtp: { received: 10, lost: 0, reordered: 0 },
  peak_limiter: { enabled: false, active: false }, rds: { pi: "C201", ps: "NEXUS" }, updated_ms: 1,
};
const composite: ChainNode = {
  ...node, node_id: "b",
  meters: {
    window_ms: 500,
    input: { left: { peak_dbfs: -6, rms_dbfs: -9 }, right: { peak_dbfs: -10, rms_dbfs: -12 }, silence: false, clipped_samples: 0 },
    mpx: { deviation_khz: 40, pilot_percent: 9, rds_percent: 3 },
  },
};

test("the texts of the drawings are complete in the eight languages", () => {
  for (const language of languages) {
    assert.deepEqual(Object.keys(VISUAL_TEXTS[language]), Object.keys(VISUAL_TEXTS.en), language);
    assert.ok(Object.values(VISUAL_TEXTS[language]).every((text) => text.length > 0), language);
  }
});

test("every section has a drawing", () => {
  for (const topic of TOPICS) assert.ok(TOPIC_ICONS[topic] in ICONS, topic);
});

test("the signal path starts with the node of the composite signal and says nothing where there is no reading", () => {
  assert.equal(pathNode([node, composite], "")?.node_id, "b");
  assert.equal(pathNode([node, composite], "a")?.node_id, "a");
  assert.equal(pathNode([], "a"), null);
  assert.equal(inputPeak(node), null);
  assert.equal(inputPeak(composite), -6);
  assert.equal(stageTone("input", null, null), "off");
  assert.equal(stageTone("mpx", node, null), "off");
  assert.equal(stageTone("tx", node, null), "off");
  assert.equal(stageTone("mpx", composite, null), "ok");
  assert.equal(stageTone("mpx", { ...composite, meters: { window_ms: 1, mpx: { deviation_khz: 80 } } }, null), "warn");
  assert.equal(stageTone("rds", { ...node, rds: { pi: "C201", ps: "" } }, null), "warn");
  assert.equal(stageTone("processing", { ...node, peak_limiter: { enabled: true, active: true } }, null), "warn");
  const tx = (figures: TxReading["figures"]): TxReading => ({ node_id: "tx", simulated: true, figures });
  assert.equal(stageTone("tx", null, tx({})), "ok");
  assert.equal(stageTone("tx", null, tx({ interlock_open: 1 })), "warn");
  assert.equal(stageTone("tx", null, tx({ fault_active: 1, muted: 1 })), "error");
});

test("shares, periods and the bars of a day stay inside their whole", () => {
  assert.equal(ratio(null, 10), null);
  assert.equal(ratio(5, 0), null);
  assert.equal(ratio(20, 10), 1);
  assert.equal(ratio(5, 10), 0.5);
  const list = segments([{ start_ms: -50, end_ms: 50, name: "x" }, { start_ms: 50, name: "y" }, { start_ms: 200, end_ms: 300, name: "z" }], 0, 100);
  assert.deepEqual(list.map((item) => [item.left, item.width]), [[0, 50], [50, 50]]);
  assert.deepEqual(shares(list, (item) => item.name), [{ name: "x", percent: 50 }, { name: "y", percent: 50 }]);
  assert.deepEqual(segments([{ start_ms: 1 }], 5, 5), []);
  assert.deepEqual(dayBars("00:00", "12:00"), [{ left: 0, width: 50 }]);
  assert.equal(dayBars("18:00", "06:00").length, 2);
  assert.deepEqual(dayBars("12:00", "24:00"), [{ left: 50, width: 50 }]);
  assert.deepEqual(dayBars("bad", "06:00"), []);
  assert.equal(paletteOf("Program"), paletteOf("Program"));
  assert.ok(paletteOf("Program") >= 0 && paletteOf("Program") < 6);
});

test("the drawings carry their values as text", () => {
  const ring = renderToStaticMarkup(createElement(Ring, { share: null, value: "\u2014", label: "Disk" }));
  assert.match(ring, /data-tone="off"/);
  assert.match(ring, /aria-label="Disk: \u2014"/);
  assert.doesNotMatch(ring, /nx-ring-fill/);
  assert.match(renderToStaticMarkup(createElement(Facts, { items: [{ icon: "clock", label: "Mode", value: "Automatic" }] })), /<dt>.*Mode<\/dt><dd>Automatic<\/dd>/);
  const week = renderToStaticMarkup(createElement(Week, { label: "Week", days: [{ name: "Mon", slots: [{ from: "22:00", to: "02:00", key: "n", text: "Night" }] }] }));
  assert.equal(week.match(/aria-label="Mon 22:00-02:00 Night"/g)?.length, 2);
  const strip = renderToStaticMarkup(createElement(Strip<{ start_ms: number }>, { label: "Log", items: [{ start_ms: 0 }], from: 0, to: 10, name: () => "Program", describe: () => "p", shareLabel: "Share" }));
  assert.match(strip, /100 %/);
  const cards = renderToStaticMarkup(createElement(Cards<number>, { items: [1, 2, 3], first: 2, more: "More", label: "L", render: (item: number) => createElement("li", { key: item }, item) }));
  assert.match(cards, /More \(1\)/);
});

test("a path without a figure is a dash and a silent one says so", () => {
  const nodes: NetworkNode[] = [{ node_id: "ip-mpx-sim", updated_ms: 1, simulated: true, path_down: true, metrics: { path_a_up: 1, path_b_up: 0 } }];
  const html = renderToStaticMarkup(createElement(PathMap, { nodes, texts: NETWORK_TEXTS.en, source: "Audio input" }));
  assert.match(html, /data-tone="ok"[^]*receiving[^]*data-tone="error"[^]*silent/);
  assert.doesNotMatch(html, /Simulated/);
  assert.match(html, /<dd>\u2014<\/dd>/);
});

test("the leg in use is the one marked", () => {
  const chain: Chain = {
    chain_id: "p", active: "backup", mode: "automatic", locks: [], events: [],
    legs: [{ leg: "main", health: "failed", usable: false, reasons: [] }, { leg: "backup", health: "ok", usable: true, reasons: [] }],
  };
  const html = renderToStaticMarkup(createElement(LegMap, { chain, name: (leg: string) => leg, output: "Output" }));
  assert.match(html, /<g data-tone="error">/);
  assert.match(html, /<g data-tone="ok" data-active="true">/);
});

test("the drawings load nothing from outside and the folded menu keeps its icons", () => {
  const folder = new URL("../src/visual/", import.meta.url);
  for (const name of readdirSync(folder)) assert.doesNotMatch(readFileSync(new URL(name, folder), "utf8"), /https?:\/\/|url\(|@import/, name);
  assert.doesNotMatch(readFileSync(new URL("../src/shell.css", import.meta.url), "utf8"), /nx-nav-group button span/);
});
