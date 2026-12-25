// NEXUSWAVE-STUDIO - the emission log of the server. It only reads.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { REASONS, type Reason } from "./automation";
import { ApiError, REQUEST_TIMEOUT_MS } from "./client";
import { isWarning, type Warning } from "./warnings";

export interface Entry {
  sequence: number;
  start_ms: number;
  end_ms?: number;
  source: string;
  source_name: string;
  profile: string;
  profile_name: string;
  reason: Reason;
  by?: string;
  interrupted: boolean;
  simulated: boolean;
}

/** A silence a node reported: still going on while it has no end. */
export interface Silence {
  sequence: number;
  node_id: string;
  start_ms: number;
  end_ms?: number;
  interrupted: boolean;
  simulated: boolean;
}

export interface EmissionLog {
  available: boolean;
  simulated: boolean;
  entries: Entry[];
  /** Null: the server is older than the silence log. */
  silences: Silence[] | null;
  /** Null: the server is older than the emergency warnings. */
  warnings: Warning[] | null;
}

export const LOG_LIMIT = 500;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): boolean => typeof value === "number" && Number.isFinite(value);

const isEntry = (value: unknown): boolean =>
  isObject(value) && isNumber(value.sequence) && isNumber(value.start_ms) && (value.end_ms === undefined || isNumber(value.end_ms)) &&
  [value.source, value.source_name, value.profile, value.profile_name].every((text) => typeof text === "string") &&
  (REASONS as readonly unknown[]).includes(value.reason) && typeof value.interrupted === "boolean" && typeof value.simulated === "boolean";

const isSilence = (value: unknown): boolean =>
  isObject(value) && isNumber(value.sequence) && typeof value.node_id === "string" && isNumber(value.start_ms) &&
  (value.end_ms === undefined || isNumber(value.end_ms)) && typeof value.interrupted === "boolean" && typeof value.simulated === "boolean";

/** Keeps what follows the contract, whatever the server sends. */
export function parseLog(body: unknown): EmissionLog {
  const found = isObject(body) ? body : {};
  const entries = Array.isArray(found.entries) ? (found.entries.filter(isEntry) as Entry[]) : [];
  const silences = Array.isArray(found.silences) ? (found.silences.filter(isSilence) as Silence[]) : null;
  const warnings = Array.isArray(found.warnings) ? found.warnings.filter(isWarning) : null;
  // A simulated period marks the log, whatever the answer itself says.
  return { available: found.available === true, simulated: found.simulated === true || entries.some((entry) => entry.simulated), entries, silences, warnings };
}

/** The periods of the last `spanMs`, newest first; all that are kept when the span is null. */
export async function fetchEmission(spanMs: number | null, fetcher: typeof fetch = fetch, token: string | null = null, nowMs: number = Date.now()): Promise<EmissionLog> {
  const path = `/api/v1/emission?limit=${LOG_LIMIT}${spanMs === null ? "" : `&from_ms=${Math.max(0, nowMs - spanMs)}`}`;
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const response = await fetcher(path, token === null ? { signal } : { signal, headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return parseLog(await response.json());
}

/** Whether the server records the silences the nodes report. A change needs a technician or an administrator. */
export async function silenceLogSetting(token: string | null, change?: boolean, fetcher: typeof fetch = fetch): Promise<boolean> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` };
  if (change !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher("/api/v1/emission/settings", {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers,
    ...(change === undefined ? {} : { method: "PUT", body: JSON.stringify({ silence_log: change }) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  const found: unknown = await response.json();
  if (!isObject(found) || typeof found.silence_log !== "boolean") throw new ApiError(200, "unknown");
  return found.silence_log;
}
