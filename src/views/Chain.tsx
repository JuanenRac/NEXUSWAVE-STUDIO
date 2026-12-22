// NEXUSWAVE-STUDIO - status of the audio chain.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ChainStatus } from "../api/client";
import type { Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "./chainFormat";

export function Chain({ chain, state, texts }: { chain: ChainStatus; state: LoadState; texts: Texts }) {
  return (
    <section className="nx-panel" aria-busy={state === "loading"}>
      <h2 className="nx-title">{texts.chain}</h2>
      {chain.simulated ? <p role="note">{texts.simulatedData}</p> : null}
      {state === "ready" ? (chain.nodes.length === 0 ? <p>{texts.noChain}</p> : null) : <p role={state === "loading" ? "status" : "alert"} data-state={state}>{texts[STATE_TEXT[state]]}</p>}
      {chain.nodes.map((node) => {
        const limiter = limiterState(node);
        return (
          <article key={node.node_id} className="nx-chain-node">
            <h3>{node.node_id}</h3>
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
    </section>
  );
}
