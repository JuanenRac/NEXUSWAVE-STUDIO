// NEXUSWAVE-STUDIO - overview of the nodes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { NodeState } from "../api/client";
import type { Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";

export function Overview({ nodes, state, texts }: { nodes: NodeState[]; state: LoadState; texts: Texts }) {
  return (
    <section className="nx-panel" aria-busy={state === "loading"}>
      <h2 className="nx-title">{texts.nodes}</h2>
      {state === "ready" ? (nodes.length === 0 ? <p>{texts.noNodes}</p> : null) : <p role={state === "loading" ? "status" : "alert"} data-state={state}>{texts[STATE_TEXT[state]]}</p>}
      <ul>
        {nodes.map((node) => (
          <li key={node.node_id}>
            <span>{node.node_id}</span>
            <span data-state={node.online ? "online" : "offline"}>{node.online ? texts.online : texts.offline}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
