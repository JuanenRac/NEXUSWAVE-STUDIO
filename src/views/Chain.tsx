// NEXUSWAVE-STUDIO - status of the audio chain.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ChainStatus } from "../api/client";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { NodeMeters } from "./Meters";
import { CONSOLE_TEXTS } from "./consoleText";
import { Tile } from "./Tile";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "./chainFormat";

export function Chain({ chain, state, language, texts }: { chain: ChainStatus; state: LoadState; language: Language; texts: Texts }) {
  const c = CONSOLE_TEXTS[language];
  return (
    <Panel id="chain" title={texts.chain} busy={state === "loading"}>
      <PanelHelp topic="chain" language={language} />
      {chain.simulated ? <p role="note">{texts.simulatedData}</p> : null}
      {state === "ready" ? (chain.nodes.length === 0 ? <p>{texts.noChain}</p> : null) : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      {chain.nodes.map((node) => {
        const limiter = limiterState(node);
        return (
          <article key={node.node_id} className="nx-chain-node">
            <h3>{node.node_id}</h3>
            <NodeMeters node={node} simulated={node.simulated ?? chain.simulated} connected={state === "ready"} language={language} />
            <h4 className="nx-group">{c.audio}</h4>
            <div className="nx-tiles">
              <Tile label={texts.level} value={formatLevel(node)} />
              <Tile label={texts.clockDrift} value={formatDrift(node)} />
              <Tile label={texts.limiter} value={texts[LIMITER_TEXT[limiter]]} level={limiter === "active" ? "warn" : undefined} />
            </div>
            <h4 className="nx-group">{c.network}</h4>
            <div className="nx-tiles">
              <Tile label={texts.rtpReceived} value={String(node.rtp.received)} />
              <Tile label={texts.rtpLost} value={String(node.rtp.lost)} note={`${lossPercent(node)} %`} level={node.rtp.lost > 0 ? "warn" : "ok"} />
              <Tile label={texts.rtpReordered} value={String(node.rtp.reordered)} />
            </div>
            <h4 className="nx-group">{c.rds}</h4>
            <div className="nx-tiles">
              <Tile label={texts.rdsPi} value={node.rds.pi} />
              <Tile label={texts.rdsPs} value={node.rds.ps === "" ? texts.noPs : node.rds.ps} />
            </div>
          </article>
        );
      })}
    </Panel>
  );
}
