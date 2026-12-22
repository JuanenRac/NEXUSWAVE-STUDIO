// NEXUSWAVE-STUDIO - calls to the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export interface NodeState {
  node_id: string;
  last_message: string;
  online: boolean;
}

/** Keeps only the entries that look like nodes, whatever the server sends. */
export function parseNodes(body: unknown): NodeState[] {
  const list = (body as { nodes?: unknown } | null)?.nodes;
  if (!Array.isArray(list)) return [];
  return list.filter((item): item is NodeState => typeof item?.node_id === "string" && typeof item.online === "boolean");
}

export async function fetchNodes(fetcher: typeof fetch = fetch): Promise<NodeState[]> {
  const response = await fetcher("/api/v1/nodes");
  if (!response.ok) throw new Error(`status ${response.status}`);
  return parseNodes(await response.json());
}

export interface ChainNode {
  node_id: string;
  level_dbfs: number;
  clock_drift_ppm: number;
  rtp: { received: number; lost: number; reordered: number };
  peak_limiter: { enabled: boolean; active: boolean };
  rds: { pi: string; ps: string };
  updated_ms: number;
}

export interface ChainStatus {
  simulated: boolean;
  nodes: ChainNode[];
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

function parseChainNode(item: unknown): ChainNode | null {
  if (!isObject(item) || !isObject(item.rtp) || !isObject(item.peak_limiter) || !isObject(item.rds)) return null;
  const { rtp, peak_limiter: limiter, rds } = item;
  const valid =
    typeof item.node_id === "string" &&
    typeof item.level_dbfs === "number" && Number.isFinite(item.level_dbfs) && item.level_dbfs <= 0 &&
    typeof item.clock_drift_ppm === "number" && Number.isFinite(item.clock_drift_ppm) &&
    isCount(rtp.received) && isCount(rtp.lost) && isCount(rtp.reordered) &&
    typeof limiter.enabled === "boolean" && typeof limiter.active === "boolean" &&
    typeof rds.pi === "string" && /^[0-9A-F]{4}$/.test(rds.pi) && typeof rds.ps === "string" && rds.ps.length <= 8 &&
    isCount(item.updated_ms);
  return valid ? (item as unknown as ChainNode) : null;
}

/** Keeps only the nodes that follow the contract of GET /api/v1/chain, whatever the server sends. */
export function parseChain(body: unknown): ChainStatus {
  const list = isObject(body) ? body.nodes : undefined;
  const nodes = Array.isArray(list) ? list.map(parseChainNode).filter((node): node is ChainNode => node !== null) : [];
  return { simulated: isObject(body) && body.simulated === true, nodes };
}

export async function fetchChain(fetcher: typeof fetch = fetch): Promise<ChainStatus> {
  const response = await fetcher("/api/v1/chain");
  if (!response.ok) throw new Error(`status ${response.status}`);
  return parseChain(await response.json());
}
