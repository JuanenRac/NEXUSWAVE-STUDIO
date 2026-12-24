// NEXUSWAVE-STUDIO - overview of the nodes.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { NodeState } from "../api/client";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { StatusBadge } from "../ui/components/StatusBadge";

export function Overview({ nodes, state, language, texts }: { nodes: NodeState[]; state: LoadState; language: Language; texts: Texts }) {
  return (
    <Panel id="nodes" title={texts.nodes} busy={state === "loading"}>
      <PanelHelp topic="nodes" language={language} />
      {state === "ready" ? (nodes.length === 0 ? <p>{texts.noNodes}</p> : null) : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      <ul>
        {nodes.map((node) => (
          <li key={node.node_id}>
            <span>{node.node_id}</span>
            <StatusBadge online={node.online} label={node.online ? texts.online : texts.offline} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
