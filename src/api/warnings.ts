// NEXUSWAVE-STUDIO - the switches of traffic messages and emergency warnings, the warnings that are on and their end.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

export interface Warning {
  sequence: number;
  node_id: string;
  state: "test" | "alarm";
  start_ms: number;
  end_ms?: number;
  end_reason?: "ended" | "expired" | "refused" | "replaced";
  max_s: number;
  by: string;
  ended_by?: string;
  answered: boolean;
  simulated: boolean;
}

export interface Alerts {
  tmc: boolean;
  ews: boolean;
  /** Absent on a server from before this switch. */
  operator_start?: boolean;
  active: Warning[];
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isNumber = (value: unknown): boolean => typeof value === "number" && Number.isFinite(value);

export const isWarning = (value: unknown): value is Warning =>
  isObject(value) && isNumber(value.sequence) && typeof value.node_id === "string" && (value.state === "test" || value.state === "alarm") &&
  isNumber(value.start_ms) && (value.end_ms === undefined || isNumber(value.end_ms)) && isNumber(value.max_s) && typeof value.by === "string";

export function parseAlerts(body: unknown): Alerts | null {
  if (!isObject(body) || typeof body.tmc !== "boolean" || typeof body.ews !== "boolean" || !Array.isArray(body.active)) return null;
  const found: Alerts = { tmc: body.tmc, ews: body.ews, active: body.active.filter(isWarning) };
  if (typeof body.operator_start === "boolean") found.operator_start = body.operator_start;
  return found;
}

async function call(fetcher: typeof fetch, path: string, token: string | null, method: string, body?: unknown): Promise<unknown> {
  const headers: Record<string, string> = token === null ? {} : { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(path, {
    method, headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const found = await response.json().then((answer: unknown) => (isObject(answer) ? answer.error : undefined), () => undefined);
    throw new ApiError(response.status, typeof found === "string" ? found : "unknown");
  }
  return response.json();
}

const alerts = (body: unknown): Alerts => {
  const found = parseAlerts(body);
  if (found === null) throw new ApiError(200, "unknown");
  return found;
};

export async function fetchAlerts(token: string | null, fetcher: typeof fetch = fetch): Promise<Alerts> {
  return alerts(await call(fetcher, "/api/v1/rds-alerts", token, "GET"));
}

/** A change needs an administrator. */
export async function saveAlerts(change: { tmc?: boolean; ews?: boolean; operator_start?: boolean }, token: string, fetcher: typeof fetch = fetch): Promise<Alerts> {
  return alerts(await call(fetcher, "/api/v1/rds-alerts", token, "PUT", change));
}

export async function endWarning(nodeId: string, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, `/api/v1/nodes/${encodeURIComponent(nodeId)}/rds-warning/end`, token, "POST");
}
