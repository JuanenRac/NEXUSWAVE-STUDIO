// NEXUSWAVE-STUDIO - the alarms of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const SEVERITIES = ["info", "warning", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];
export const KINDS = ["raised", "acknowledged", "cleared"] as const;

export interface Alarm {
  node_id: string;
  code: string;
  severity: Severity;
  acknowledged: boolean;
  acknowledged_by?: string;
  /** What raised it, as the sender wrote it. */
  message?: string;
  /** The words of the server for a code, in the language asked for. */
  title?: string;
  action?: string;
  since_ms: number;
}

export interface HistoryEntry {
  node_id: string;
  code: string;
  severity: Severity;
  kind: (typeof KINDS)[number];
  at_ms: number;
  /** Who acknowledged it. */
  actor?: string;
  title?: string;
}

export interface Alarms {
  active: Alarm[];
  history: HistoryEntry[];
}

export const NO_ALARMS: Alarms = { active: [], history: [] };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): boolean => value === undefined || typeof value === "string";
const isAlarmLike = (item: unknown): item is Record<string, unknown> =>
  isObject(item) && typeof item.node_id === "string" && typeof item.code === "string" && (SEVERITIES as readonly unknown[]).includes(item.severity);

/** Keeps only the entries that follow the contract of GET /api/v1/alarms, whatever the server sends. */
export function parseAlarms(body: unknown): Alarms {
  const active = isObject(body) && Array.isArray(body.active) ? body.active : [];
  const history = isObject(body) && Array.isArray(body.history) ? body.history : [];
  return {
    active: active.filter((item): item is Alarm & Record<string, unknown> =>
      isAlarmLike(item) && typeof item.acknowledged === "boolean" && Number.isFinite(item.since_ms) && isText(item.message) && isText(item.acknowledged_by) && isText(item.title) && isText(item.action)),
    history: history.filter((item): item is HistoryEntry & Record<string, unknown> =>
      isAlarmLike(item) && (KINDS as readonly unknown[]).includes(item.kind) && Number.isFinite(item.at_ms) && isText(item.actor) && isText(item.title)),
  };
}

async function call(fetcher: typeof fetch, path: string, token: string | null, body?: unknown): Promise<unknown> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(path, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers,
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return response.json();
}

/** With a language, a server that knows it answers the messages of the nodes in it; an older one takes no notice. */
export async function fetchAlarms(fetcher: typeof fetch = fetch, token: string | null = null, language: string | null = null): Promise<Alarms> {
  return parseAlarms(await call(fetcher, language === null ? "/api/v1/alarms" : `/api/v1/alarms?lang=${language}`, token));
}

export async function acknowledgeAlarm(alarm: { node_id: string; code: string }, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, "/api/v1/alarms/acknowledge", token, { node_id: alarm.node_id, code: alarm.code });
}
