// NEXUSWAVE-STUDIO - how long the server keeps the history of readings, and changing it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export const LIMITS = ["ceiling", "disk", "memory"] as const;
export type Limit = (typeof LIMITS)[number];

export interface Retention {
  retention_hours: number;
  default_hours: number;
  max_hours: number;
  limited_by: Limit;
  used_bytes: number;
  bytes_per_hour: number;
  disk_free_bytes: number | null;
  kept: boolean;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): boolean => typeof value === "number" && Number.isFinite(value) && value >= 0;

export function parseRetention(body: unknown): Retention | null {
  if (!isObject(body)) return null;
  const numbers = [body.retention_hours, body.default_hours, body.max_hours, body.used_bytes, body.bytes_per_hour];
  const free = body.disk_free_bytes;
  const valid = numbers.every(isNumber) && (LIMITS as readonly unknown[]).includes(body.limited_by) && typeof body.kept === "boolean" &&
    (free === null || isNumber(free));
  return valid ? (body as unknown as Retention) : null;
}

async function call(fetcher: typeof fetch, token: string | null, method: string, body?: unknown): Promise<Retention> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher("/api/v1/history-settings", {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  const found = parseRetention(await response.json());
  if (found === null) throw new ApiError(response.status, "unknown");
  return found;
}

export const fetchRetention = (fetcher: typeof fetch = fetch, token: string | null = null): Promise<Retention> => call(fetcher, token, "GET");

export const saveRetention = (hours: number, token: string, fetcher: typeof fetch = fetch): Promise<Retention> =>
  call(fetcher, token, "PUT", { retention_hours: hours });
