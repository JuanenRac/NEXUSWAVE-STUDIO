// NEXUSWAVE-STUDIO - the history of readings the server keeps.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export type HistoryKind = "mpx" | "source" | "processing" | "chain" | "transmitter";

export interface HistoryIndex {
  retention_hours: number;
  step_s: number;
  nodes: string[];
}

export interface HistoryPoint {
  t_ms: number;
  min: number;
  mean: number;
  max: number;
  count: number;
  simulated: boolean;
}

export interface HistorySeries {
  kind: HistoryKind;
  metric: string;
  simulated: boolean;
  points: HistoryPoint[];
}

export interface HistoryData {
  node_id: string;
  from_ms: number;
  to_ms: number;
  step_ms: number;
  series: HistorySeries[];
}

const KINDS: readonly string[] = ["mpx", "source", "processing", "chain", "transmitter"];
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** Keeps what follows the contract, whatever the server sends; each node once. */
export function parseIndex(body: unknown): HistoryIndex {
  const found = isObject(body) ? body : {};
  const series = Array.isArray(found.series) ? found.series : [];
  const nodes = series.map((item) => (isObject(item) ? item.node_id : null)).filter((id): id is string => typeof id === "string");
  return {
    retention_hours: isNumber(found.retention_hours) ? found.retention_hours : 0,
    step_s: isNumber(found.step_s) ? found.step_s : 0,
    nodes: [...new Set(nodes)].sort(),
  };
}

const parsePoint = (item: unknown): item is HistoryPoint =>
  isObject(item) && [item.t_ms, item.min, item.mean, item.max, item.count].every(isNumber) && typeof item.simulated === "boolean";

export function parseHistory(body: unknown): HistoryData | null {
  if (!isObject(body) || typeof body.node_id !== "string" || ![body.from_ms, body.to_ms, body.step_ms].every(isNumber)) return null;
  const list = Array.isArray(body.series) ? body.series : [];
  const series = list.flatMap((item): HistorySeries[] => {
    if (!isObject(item) || !KINDS.includes(item.kind as string) || typeof item.metric !== "string" || !Array.isArray(item.points)) return [];
    const points = item.points.filter(parsePoint);
    // A simulated point marks the series, whatever the series itself says.
    const simulated = item.simulated === true || points.some((point) => point.simulated);
    return [{ kind: item.kind as HistoryKind, metric: item.metric, simulated, points }];
  });
  return { node_id: body.node_id, from_ms: body.from_ms as number, to_ms: body.to_ms as number, step_ms: body.step_ms as number, series };
}

async function read(fetcher: typeof fetch, path: string, token: string | null): Promise<unknown> {
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const response = await fetcher(path, token === null ? { signal } : { signal, headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return response.json();
}

export async function fetchHistoryIndex(fetcher: typeof fetch = fetch, token: string | null = null): Promise<HistoryIndex> {
  return parseIndex(await read(fetcher, "/api/v1/history", token));
}

/** The last `spanMs` of one node, counted by the clock of the server; null when it keeps nothing of it. */
export async function fetchHistory(nodeId: string, spanMs: number, fetcher: typeof fetch = fetch, token: string | null = null, nowMs: number = Date.now()): Promise<HistoryData | null> {
  const path = `/api/v1/history/${encodeURIComponent(nodeId)}?from_ms=${Math.max(0, nowMs - spanMs)}&to_ms=${nowMs}&max_points=300`;
  try {
    return parseHistory(await read(fetcher, path, token));
  } catch (failure) {
    if (failure instanceof ApiError && failure.status === 404) return null;
    throw failure;
  }
}
