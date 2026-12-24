// NEXUSWAVE-STUDIO - status of the audio chain.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ChainStatus } from "../api/client";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { NodeMeters } from "./Meters";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "./chainFormat";

export function Chain({ chain, state, language, texts }: { chain: ChainStatus; state: LoadState; language: Language; texts: Texts }) {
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
            <dl>
              <dt>{texts.level}</dt>
              <dd>{formatLevel(node)}</dd>
              <dt>{texts.clockDrift}</dt>
              <dd>{formatDrift(node)}</dd>
              <dt>{texts.rtpReceived}</dt>
              <dd>{node.rtp.received}</dd>
              <dt>{texts.rtpLost}</dt>
              <dd>{node.rtp.lost} ({lossPercent(node)} %)</dd>
              <dt>{texts.rtpReordered}</dt>
              <dd>{node.rtp.reordered}</dd>
              <dt>{texts.limiter}</dt>
              <dd data-state={limiter}>{texts[LIMITER_TEXT[limiter]]}</dd>
              <dt>{texts.rdsPi}</dt>
              <dd>{node.rds.pi}</dd>
              <dt>{texts.rdsPs}</dt>
              <dd>{node.rds.ps === "" ? texts.noPs : node.rds.ps}</dd>
            </dl>
          </article>
        );
      })}
    </Panel>
  );
}
