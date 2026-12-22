// NEXUSWAVE-STUDIO - status of the audio chain.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ChainStatus } from "../api/client";
import type { Texts } from "../locales/index";
import { formatDrift, formatLevel, LIMITER_TEXT, limiterState, lossPercent } from "./chainFormat";

export function Chain({ chain, failed, texts }: { chain: ChainStatus; failed: boolean; texts: Texts }) {
  return (
    <section className="nx-panel">
      <h2 className="nx-title">{texts.chain}</h2>
      {chain.simulated ? <p role="note">{texts.simulatedData}</p> : null}
      {failed ? <p role="alert">{texts.noServer}</p> : chain.nodes.length === 0 ? <p>{texts.noChain}</p> : null}
      {chain.nodes.map((node) => {
        const state = limiterState(node);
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
              <dd data-state={state}>{texts[LIMITER_TEXT[state]]}</dd>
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
