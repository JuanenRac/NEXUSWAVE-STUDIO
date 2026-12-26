// NEXUSWAVE-STUDIO - calls to the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

/** The server answered with an error: the HTTP status and the error code it gave ("unknown" when it gave none). */
export class ApiError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(`request failed with status ${status} (${code})`);
    this.name = "ApiError";
  }
}

/** A request that has not been answered after this long is given up, so a silent server cannot leave a view loading for ever. */
export const REQUEST_TIMEOUT_MS = 10_000;

async function ensureOk(response: Response): Promise<void> {
  if (response.ok) return;
  let code = "unknown";
  try {
    const found = ((await response.json()) as { error?: unknown } | null)?.error;
    if (typeof found === "string") code = found;
  } catch {
    // the body is not JSON: the status is all there is
  }
  throw new ApiError(response.status, code);
}

/**
 * The read token of a server set up with NEXUSWAVE_READ_TOKEN, as typed by the person: null when it cannot be one (empty,
 * or with characters that cannot travel in a header). The console keeps it in memory only, never in the address or in storage.
 */
export function cleanToken(value: string): string | null {
  const token = value.trim();
  return /^[\x21-\x7e]+$/.test(token) ? token : null;
}

export function readRequest(token: string | null): RequestInit {
  const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  return token === null ? { signal } : { signal, headers: { authorization: `Bearer ${token}` } };
}

export interface NodeState {
  node_id: string;
  last_message: string;
  /** When the server last heard it. */
  last_seen_ms?: number;
  online: boolean;
}

/** Keeps only the entries that look like nodes, whatever the server sends. */
export function parseNodes(body: unknown): NodeState[] {
  const list = (body as { nodes?: unknown } | null)?.nodes;
  if (!Array.isArray(list)) return [];
  return list.filter((item): item is NodeState => typeof item?.node_id === "string" && typeof item.online === "boolean");
}

export async function fetchNodes(fetcher: typeof fetch = fetch, token: string | null = null): Promise<NodeState[]> {
  const response = await fetcher("/api/v1/nodes", readRequest(token));
  await ensureOk(response);
  return parseNodes(await response.json());
}

export interface ChannelLevel {
  peak_dbfs: number;
  rms_dbfs: number;
}

/** Readings for level meters. A part the node does not have is left out. */
export interface ChainMeters {
  window_ms: number;
  input?: { left: ChannelLevel; right: ChannelLevel; silence: boolean; clipped_samples: number };
  mpx?: { deviation_khz?: number; pilot_percent?: number; rds_percent?: number; clipped_samples?: number };
}

export interface ChainNode {
  node_id: string;
  level_dbfs: number;
  clock_drift_ppm: number;
  rtp: { received: number; lost: number; reordered: number };
  peak_limiter: { enabled: boolean; active: boolean };
  rds: { pi: string; ps: string };
  updated_ms: number;
  /** True when the values were computed by a program and not measured. Absent: not stated. */
  simulated?: boolean;
  meters?: ChainMeters;
}

export interface ChainStatus {
  simulated: boolean;
  nodes: ChainNode[];
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const isCount = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value) && value >= 0;

const isDbfs = (value: unknown): boolean => typeof value === "number" && value >= -120 && value <= 0;
const isChannel = (value: unknown): boolean => isObject(value) && isDbfs(value.peak_dbfs) && isDbfs(value.rms_dbfs);

function validMeters(value: unknown): value is ChainMeters {
  if (!isObject(value) || !isCount(value.window_ms) || value.window_ms < 1) return false;
  const { input, mpx } = value;
  if (input !== undefined && !(isObject(input) && isChannel(input.left) && isChannel(input.right) &&
    typeof input.silence === "boolean" && isCount(input.clipped_samples))) return false;
  return mpx === undefined || (isObject(mpx) && Object.values(mpx).every((item) => typeof item === "number" && Number.isFinite(item) && item >= 0));
}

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
  if (!valid) return null;
  const node = { ...(item as unknown as ChainNode) };
  // Readings that do not follow the contract are not drawn; the node is still shown.
  if (node.meters !== undefined && !validMeters(node.meters)) delete node.meters;
  return node;
}

/** Keeps only the nodes that follow the contract of GET /api/v1/chain, whatever the server sends. */
export function parseChain(body: unknown): ChainStatus {
  const list = isObject(body) ? body.nodes : undefined;
  const nodes = Array.isArray(list) ? list.map(parseChainNode).filter((node): node is ChainNode => node !== null) : [];
  return { simulated: isObject(body) && body.simulated === true, nodes };
}

export async function fetchChain(fetcher: typeof fetch = fetch, token: string | null = null, meters = false): Promise<ChainStatus> {
  // A server older than the meters ignores the query and answers without them.
  const response = await fetcher(meters ? "/api/v1/chain?detail=meters" : "/api/v1/chain", readRequest(token));
  await ensureOk(response);
  return parseChain(await response.json());
}
