// NEXUSWAVE-STUDIO - the power timetable of a transmitter, as the server keeps it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";
import type { Command, CommandStatus } from "./commands";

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
  /** Held at 0 W by the operator. Absent: the server is older than the orders to nodes. */
  mute?: boolean;
  /** The level is sent to the node. Absent: as above. */
  send?: boolean;
}

export const HOLDS = ["fault", "interlock", "mute"] as const;
export type Hold = (typeof HOLDS)[number];
export type PowerReason = "override" | "slot" | "default" | Hold;

/** What the node of the transmitter last reported; a figure it did not give is null. */
export interface NodeReport {
  reported_ms: number;
  simulated: boolean;
  power_w: number | null;
  setpoint_w: number | null;
  max_w: number | null;
  fault: boolean;
  interlock_open: boolean;
  muted: boolean;
  /** Absent on an older server. */
  frequency_mhz?: number | null;
  power_control?: boolean | null;
  /** Too old to be of now; it holds nothing then. */
  stale: boolean;
}

/** The last order the timetable sent, with how the node answered. */
export interface PowerOrder {
  power_w: number;
  sent_ms: number;
  status: CommandStatus | null;
  reason?: string;
}

/** A power asked for above the maximum of the node, limited to it. */
export interface Limited {
  requested_w: number;
  max_w: number;
}

export interface PowerStatus {
  programme: PowerProgramme;
  level_w: number | null;
  reason: PowerReason | null;
  next: { at_ms: number; power_w: number } | null;
  clock_ok: boolean;
  simulated: boolean;
  /** Both absent on a server older than the orders to nodes. */
  node?: NodeReport | null;
  order?: PowerOrder | null;
  limited?: Limited;
  changes: { at_ms: number; power_w: number; reason?: PowerReason }[];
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

/** Whether the server can send power to a node: an older one has neither `send` nor `mute` and refuses them. */
export const canOrder = (status: PowerStatus): boolean => typeof status.programme.send === "boolean";

/** One setpoint by hand, limited to the maximum of the node. The node answers later; the order returned is only "sent". */
export async function sendPower(node: string, powerW: number, token: string, fetcher: typeof fetch = fetch): Promise<Command & { limited?: Limited }> {
  const response = await fetcher(`/api/v1/nodes/${encodeURIComponent(node)}/power`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ power_w: powerW }),
  });
  if (!response.ok) {
    const found = await response.json().then((answer: unknown) => (answer as { error?: unknown } | null)?.error, () => undefined);
    throw new ApiError(response.status, typeof found === "string" ? found : "unknown");
  }
  return (await response.json()) as Command & { limited?: Limited };
}
