// NEXUSWAVE-STUDIO - the network readings of the nodes and the switch of the warning of one path down.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError, readRequest, REQUEST_TIMEOUT_MS } from "./client";

export const NETWORK_METRICS = ["sync_error_us", "path_a_up", "path_b_up", "path_a_missed", "path_b_missed", "path_differential_ms"] as const;
export type NetworkMetric = (typeof NETWORK_METRICS)[number];

export interface NetworkNode {
  node_id: string;
  updated_ms: number;
  simulated: boolean;
  path_down: boolean;
  /** A missing metric does not apply; it is not zero. */
  metrics: Partial<Record<NetworkMetric, number>>;
}

export interface Network {
  path_alarm: boolean;
  nodes: NetworkNode[];
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function parseNode(value: unknown): NetworkNode | null {
  if (!isObject(value) || !isObject(value.metrics) || typeof value.node_id !== "string" || typeof value.simulated !== "boolean" ||
    typeof value.path_down !== "boolean" || !Number.isInteger(value.updated_ms)) return null;
  const metrics: NetworkNode["metrics"] = {};
  for (const name of NETWORK_METRICS) {
    const found = value.metrics[name];
    if (typeof found === "number" && Number.isFinite(found)) metrics[name] = found;
  }
  return { node_id: value.node_id, updated_ms: value.updated_ms as number, simulated: value.simulated, path_down: value.path_down, metrics };
}

export function parseNetwork(body: unknown): Network | null {
  if (!isObject(body) || typeof body.path_alarm !== "boolean" || !Array.isArray(body.nodes)) return null;
  const nodes = body.nodes.map(parseNode).filter((node): node is NetworkNode => node !== null);
  return { path_alarm: body.path_alarm, nodes };
}

async function answerOf(response: Response): Promise<Network> {
  if (!response.ok) throw new ApiError(response.status, "unknown");
  const found = parseNetwork(await response.json());
  if (found === null) throw new ApiError(response.status, "unknown");
  return found;
}

export async function fetchNetwork(token: string | null, fetcher: typeof fetch = fetch): Promise<Network> {
  return answerOf(await fetcher("/api/v1/network", readRequest(token)));
}

export async function savePathAlarm(on: boolean, token: string, fetcher: typeof fetch = fetch): Promise<Network> {
  return answerOf(await fetcher("/api/v1/network", {
    method: "PUT",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ path_alarm: on }),
  }));
}
