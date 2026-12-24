// NEXUSWAVE-STUDIO - the geometry of a history chart, and its table as CSV.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { HistoryData, HistoryPoint } from "../api/history";

export const WIDTH = 600;
export const HEIGHT = 120;

/** The points in runs without a hole: a hole is a time well over the usual one between two points, so it is not drawn through. */
export function runs(points: HistoryPoint[], stepMs: number): HistoryPoint[][] {
  const gaps = points.slice(1).map((point, i) => point.t_ms - points[i].t_ms).sort((a, b) => a - b);
  const usual = gaps.length === 0 ? stepMs : gaps[Math.floor(gaps.length / 2)];
  const most = Math.max(stepMs * 1.5, usual * 2.5);
  const found: HistoryPoint[][] = [];
  for (const point of points) {
    const run = found[found.length - 1];
    if (run !== undefined && point.t_ms - run[run.length - 1].t_ms <= most) run.push(point);
    else found.push([point]);
  }
  return found;
}

export interface Range {
  low: number;
  high: number;
}

/** The values of the vertical axis, with some room; a flat series sits in the middle. */
export function rangeOf(points: HistoryPoint[]): Range {
  let low = Infinity;
  let high = -Infinity;
  for (const point of points) {
    low = Math.min(low, point.min);
    high = Math.max(high, point.max);
  }
  if (low > high) return { low: 0, high: 1 };
  const room = high === low ? Math.max(1, Math.abs(high) * 0.05) : (high - low) * 0.08;
  // A reading that is never negative, such as a count, gets no axis below zero.
  return { low: low >= 0 ? Math.max(0, low - room) : low - room, high: high + room };
}

const round = (value: number): number => Math.round(value * 10) / 10;

/** The line of the means and the band from the lowest to the highest reading, as SVG paths. */
export function paths(points: HistoryPoint[], fromMs: number, toMs: number, stepMs: number): { line: string; band: string } {
  const { low, high } = rangeOf(points);
  const x = (t: number): number => round(Math.min(WIDTH, Math.max(0, ((t + stepMs / 2 - fromMs) / (toMs - fromMs)) * WIDTH)));
  const y = (value: number): number => round(HEIGHT - ((value - low) / (high - low)) * HEIGHT);
  let line = "";
  let band = "";
  for (const run of runs(points, stepMs)) {
    line += run.map((point, i) => `${i === 0 ? "M" : "L"}${x(point.t_ms)} ${y(point.mean)}`).join("");
    // A lone point has no length: the round end of the stroke draws it.
    if (run.length === 1) line += "h0";
    else {
      band += run.map((point, i) => `${i === 0 ? "M" : "L"}${x(point.t_ms)} ${y(point.max)}`).join("");
      band += [...run].reverse().map((point) => `L${x(point.t_ms)} ${y(point.min)}`).join("") + "Z";
    }
  }
  return { line, band };
}

export const shortNumber = (value: number): string => String(Number(value.toFixed(Math.abs(value) >= 100 ? 1 : 2)));

/** Lowest, mean (of all readings), highest and last mean of a series. */
export function summary(points: HistoryPoint[]): { min: number; mean: number; max: number; last: number } | null {
  if (points.length === 0) return null;
  let sum = 0;
  let count = 0;
  let min = Infinity;
  let max = -Infinity;
  for (const point of points) {
    sum += point.mean * point.count;
    count += point.count;
    min = Math.min(min, point.min);
    max = Math.max(max, point.max);
  }
  return { min, mean: sum / Math.max(1, count), max, last: points[points.length - 1].mean };
}

/** The point closest to a place of the chart, given as a share of its width. */
export function nearest(points: HistoryPoint[], share: number, fromMs: number, toMs: number, stepMs: number): HistoryPoint | null {
  const t = fromMs + share * (toMs - fromMs) - stepMs / 2;
  let found: HistoryPoint | null = null;
  for (const point of points) if (found === null || Math.abs(point.t_ms - t) < Math.abs(found.t_ms - t)) found = point;
  return found;
}

/** The points as CSV. The node and the metric names follow the contract, so none of them holds a comma or a quote. */
export function toCsv(data: HistoryData): string {
  const rows = data.series.flatMap((series) =>
    series.points.map((point) => [data.node_id, series.kind, series.metric, new Date(point.t_ms).toISOString(), point.min, point.mean, point.max, point.count, point.simulated].join(",")),
  );
  return ["node_id,kind,metric,time,min,mean,max,count,simulated", ...rows].join("\n") + "\n";
}
