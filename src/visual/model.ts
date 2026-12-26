// NEXUSWAVE-STUDIO - what the drawings show, worked out from the readings. What nothing reports stays without a value.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ChainNode } from "../api/client";

export type Tone = "ok" | "warn" | "error" | "off";

export const STAGES = ["input", "processing", "rds", "mpx", "tx"] as const;
export type StageId = (typeof STAGES)[number];

/** The latest figures of a node that reports a transmitter; a figure it does not give is left out. */
export interface TxReading {
  node_id: string;
  simulated: boolean;
  figures: Partial<Record<string, number>>;
}

/** The highest peak deviation of FM broadcasting, in kHz. */
export const MAX_DEVIATION_KHZ = 75;

/** The node the path starts with: one that reports the composite signal, or else the first one. */
export function pathNode(nodes: readonly ChainNode[], chosen: string): ChainNode | null {
  return nodes.find((node) => node.node_id === chosen) ?? nodes.find((node) => node.meters?.mpx !== undefined) ?? nodes[0] ?? null;
}

/** Highest of the two peaks of the input, or null when the node does not measure them. */
export function inputPeak(node: ChainNode): number | null {
  const input = node.meters?.input;
  return input === undefined ? null : Math.max(input.left.peak_dbfs, input.right.peak_dbfs);
}

export function stageTone(stage: StageId, node: ChainNode | null, tx: TxReading | null): Tone {
  if (stage === "tx") {
    if (tx === null) return "off";
    const { fault_active: fault, interlock_open: open, muted } = tx.figures;
    return fault ? "error" : open || muted ? "warn" : "ok";
  }
  if (node === null) return "off";
  if (stage === "input") {
    const input = node.meters?.input;
    return input?.silence || (input?.clipped_samples ?? 0) > 0 ? "warn" : "ok";
  }
  if (stage === "processing") return node.peak_limiter.enabled && node.peak_limiter.active ? "warn" : "ok";
  if (stage === "rds") return node.rds.ps === "" ? "warn" : "ok";
  const mpx = node.meters?.mpx;
  if (mpx === undefined) return "off";
  return (mpx.deviation_khz ?? 0) > MAX_DEVIATION_KHZ || (mpx.clipped_samples ?? 0) > 0 ? "warn" : "ok";
}

/** A share of a whole as 0 to 1; null when there is no whole. */
export function ratio(value: number | null | undefined, whole: number | null | undefined): number | null {
  if (value === null || value === undefined || !whole || whole <= 0) return null;
  return Math.min(1, Math.max(0, value / whole));
}

export interface Period {
  start_ms: number;
  end_ms?: number;
}

export interface Segment<T> {
  item: T;
  /** Position and width as shares (0 to 100) of the time shown. */
  left: number;
  width: number;
}

/** Where each period falls between two moments; one that has not ended goes up to the last one. */
export function segments<T extends Period>(items: readonly T[], from: number, to: number): Segment<T>[] {
  const span = to - from;
  if (span <= 0) return [];
  return items.flatMap((item): Segment<T>[] => {
    const start = Math.max(from, item.start_ms);
    const end = Math.min(to, item.end_ms ?? to);
    return end < start ? [] : [{ item, left: ((start - from) / span) * 100, width: ((end - start) / span) * 100 }];
  });
}

/** How much of the time each name takes among the segments, the largest first. */
export function shares<T>(list: readonly Segment<T>[], name: (item: T) => string): { name: string; percent: number }[] {
  const total = list.reduce((sum, segment) => sum + segment.width, 0);
  if (total <= 0) return [];
  const found = new Map<string, number>();
  for (const segment of list) found.set(name(segment.item), (found.get(name(segment.item)) ?? 0) + segment.width);
  return [...found].map(([key, width]) => ({ name: key, percent: Math.round((width / total) * 100) })).sort((a, b) => b.percent - a.percent);
}

const minutes = (clock: string): number | null => {
  const found = /^([01]?\d|2[0-4]):([0-5]\d)$/.exec(clock);
  return found === null ? null : Math.min(1440, Number(found[1]) * 60 + Number(found[2]));
};

/** The bars of a slot of the day, in shares of 24 hours; one that passes midnight is drawn in two pieces. */
export function dayBars(from: string, to: string): { left: number; width: number }[] {
  const start = minutes(from);
  const end = minutes(to);
  if (start === null || end === null || start === end) return [];
  const bar = (a: number, b: number) => ({ left: (a / 1440) * 100, width: ((b - a) / 1440) * 100 });
  return (end > start ? [bar(start, end)] : [bar(start, 1440), bar(0, end)]).filter((part) => part.width > 0);
}

/** A colour of the palette for a name: the same name always takes the same one. */
export function paletteOf(name: string, size = 6): number {
  let sum = 0;
  for (const letter of name) sum = (sum * 31 + letter.codePointAt(0)!) % 100_003;
  return sum % size;
}
