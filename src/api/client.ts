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
