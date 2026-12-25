// NEXUSWAVE-STUDIO - orders to nodes. The console never asks a transmitter to start: RF is never switched on from here.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, REQUEST_TIMEOUT_MS } from "./client";

/** The orders the console offers. The server also knows "transmitter.start", which is left out on purpose. */
export const ORDERS = ["identify", "restart", "transmitter.stop"] as const;
export type Order = (typeof ORDERS)[number];
/** The orders a role is offered: the server refuses `restart` to an operator. */
export const ordersFor = (role: string): readonly Order[] => (role === "operator" ? ORDERS.filter((order) => order !== "restart") : ORDERS);
/** Every name the list of the server may hold; "rds.apply" is sent by the RDS editor. */
export const NAMES = [...ORDERS, "transmitter.start", "rds.apply", "transmitter.power.set"] as const;
export type CommandName = (typeof NAMES)[number];
export const STATUSES = ["sent", "acknowledged", "done", "rejected", "failed", "timed_out"] as const;
export type CommandStatus = (typeof STATUSES)[number];

export interface Command {
  request_id: string;
  node_id: string;
  name: CommandName;
  status: CommandStatus;
  sent_ms: number;
  actor: string;
  reason?: string;
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const oneOf = (list: readonly string[], value: unknown): boolean => (list as readonly unknown[]).includes(value);

export function parseCommands(body: unknown): Command[] {
  const list = isObject(body) && Array.isArray(body.commands) ? body.commands : [];
  return list.filter((item): item is Command & Record<string, unknown> =>
    isObject(item) && typeof item.request_id === "string" && typeof item.node_id === "string" && typeof item.actor === "string" &&
    oneOf(NAMES, item.name) && oneOf(STATUSES, item.status) && Number.isFinite(item.sent_ms));
}

async function call(fetcher: typeof fetch, path: string, token: string, body?: unknown): Promise<unknown> {
  const headers: Record<string, string> = { authorization: `Bearer ${token}` };
  if (body !== undefined) headers["content-type"] = "application/json";
  const response = await fetcher(path, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers,
    ...(body === undefined ? {} : { method: "POST", body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const found = await response.json().then((answer: unknown) => (isObject(answer) ? answer.error : undefined), () => undefined);
    throw new ApiError(response.status, typeof found === "string" ? found : "unknown");
  }
  return response.json();
}

export async function fetchCommands(token: string, fetcher: typeof fetch = fetch): Promise<Command[]> {
  return parseCommands(await call(fetcher, "/api/v1/commands", token));
}

export async function sendOrder(nodeId: string, name: Order, token: string, fetcher: typeof fetch = fetch): Promise<void> {
  await call(fetcher, `/api/v1/nodes/${encodeURIComponent(nodeId)}/commands`, token, { name });
}

/** The text of the RDS editor for one RDS node, which checks it and answers like to any order. */
export async function sendRds(nodeId: string, settings: string, token: string, fetcher: typeof fetch = fetch, confirm = false): Promise<void> {
  // `confirm` goes only with an emergency alarm or test, which the person has ticked.
  await call(fetcher, `/api/v1/nodes/${encodeURIComponent(nodeId)}/rds`, token, confirm ? { settings, confirm } : { settings });
}
