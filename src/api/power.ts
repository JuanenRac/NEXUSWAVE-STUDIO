// NEXUSWAVE-STUDIO - the power timetable of a transmitter, as the server keeps it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export interface PowerSlot {
  enabled: boolean;
  days: number[];
  from: string;
  to: string;
  date_from?: string;
  date_to?: string;
  priority: number;
  power_w: number;
}

export interface PowerProgramme {
  enabled: boolean;
  max_w: number;
  default_w: number;
  ramp_s: number;
  slots: PowerSlot[];
  override: { power_w: number; until_ms: number } | null;
}

export interface PowerStatus {
  programme: PowerProgramme;
  level_w: number | null;
  reason: "override" | "slot" | "default" | null;
  next: { at_ms: number; power_w: number } | null;
  clock_ok: boolean;
  simulated: boolean;
  changes: { at_ms: number; power_w: number }[];
}

export function parsePowerStatus(body: unknown): PowerStatus | null {
  const value = body as PowerStatus | null;
  const programme = value?.programme;
  return programme && typeof programme.enabled === "boolean" && Array.isArray(programme.slots) && Array.isArray(value.changes) ? value : null;
}

async function call(node: string, method: string, token: string, body: PowerProgramme | undefined, fetcher: typeof fetch): Promise<PowerStatus> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(`/api/v1/nodes/${encodeURIComponent(node)}/power-schedule`, {
    signal: AbortSignal.timeout(2 * REQUEST_TIMEOUT_MS),
    method,
    headers,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new ApiError(response.status, "unknown");
  const status = parsePowerStatus(await response.json());
  if (status === null) throw new ApiError(200, "unknown");
  return status;
}

export const fetchPower = (node: string, token: string, fetcher: typeof fetch = fetch): Promise<PowerStatus> => call(node, "GET", token, undefined, fetcher);
export const savePower = (node: string, programme: PowerProgramme, token: string, fetcher: typeof fetch = fetch): Promise<PowerStatus> =>
  call(node, "PUT", token, programme, fetcher);
