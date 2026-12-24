// NEXUSWAVE-STUDIO - the emission log of the server. It only reads.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { REASONS, type Reason } from "./automation";
import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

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

export interface EmissionLog {
  available: boolean;
  simulated: boolean;
  entries: Entry[];
}

export const LOG_LIMIT = 500;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): boolean => typeof value === "number" && Number.isFinite(value);

const isEntry = (value: unknown): boolean =>
  isObject(value) && isNumber(value.sequence) && isNumber(value.start_ms) && (value.end_ms === undefined || isNumber(value.end_ms)) &&
  [value.source, value.source_name, value.profile, value.profile_name].every((text) => typeof text === "string") &&
  (REASONS as readonly unknown[]).includes(value.reason) && typeof value.interrupted === "boolean" && typeof value.simulated === "boolean";

/** Keeps what follows the contract, whatever the server sends. */
export function parseLog(body: unknown): EmissionLog {
  const found = isObject(body) ? body : {};
  const entries = Array.isArray(found.entries) ? (found.entries.filter(isEntry) as Entry[]) : [];
  // A simulated period marks the log, whatever the answer itself says.
  return { available: found.available === true, simulated: found.simulated === true || entries.some((entry) => entry.simulated), entries };
}

/** The periods of the last `spanMs`, newest first; all that are kept when the span is null. */
export async function fetchEmission(spanMs: number | null, fetcher: typeof fetch = fetch, token: string | null = null, nowMs: number = Date.now()): Promise<EmissionLog> {
  const path = `/api/v1/emission?limit=${LOG_LIMIT}${spanMs === null ? "" : `&from_ms=${Math.max(0, nowMs - spanMs)}`}`;
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const response = await fetcher(path, token === null ? { signal } : { signal, headers: { authorization: `Bearer ${token}` } });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  return parseLog(await response.json());
}
