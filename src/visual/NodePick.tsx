// NEXUSWAVE-STUDIO - the nodes as cards to choose one, beside the list that does the same.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { NodeState } from "../api/client";
import { Icon } from "./Icon";

export function NodePick({ nodes, value, onChange }: { nodes: readonly NodeState[]; value: string; onChange: (node: string) => void }) {
  if (nodes.length === 0) return null;
  return (
    <div className="nx-nodepick">
      {nodes.map((node) => (
        <button key={node.node_id} type="button" data-online={node.online} aria-pressed={node.node_id === value} onClick={() => onChange(node.node_id)}>
          <span className="nx-nodepick-icon"><Icon name="node" size={22} /></span>
          <span>{node.node_id}</span>
        </button>
      ))}
    </div>
  );
}
