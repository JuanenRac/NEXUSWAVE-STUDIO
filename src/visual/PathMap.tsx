// NEXUSWAVE-STUDIO - the two network paths, A and B, of each node, drawn as two lines from the source to the node. Choosing a path
// opens its readings. A figure a node does not report is a dash.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { NetworkNode } from "../api/network";
import type { NetworkTexts } from "../views/networkText";
import { Icon } from "./Icon";
import type { Tone } from "./model";
import { Facts } from "./parts";

const DASH = "\u2014";
const PATHS = [
  { id: "a", up: "path_a_up", missed: "path_a_missed" },
  { id: "b", up: "path_b_up", missed: "path_b_missed" },
] as const;

export function PathMap({ nodes, texts, source }: { nodes: readonly NetworkNode[]; texts: NetworkTexts; source: string }) {
  const [chosen, setChosen] = useState("");
  const figure = (value: number | undefined): string => (value === undefined ? DASH : String(Math.round(value * 100) / 100));
  return (
    <ul className="nx-netmap">
      {nodes.map((node) => (
        <li key={node.node_id} className="nx-net" data-simulated={node.simulated || undefined}>
          <div className="nx-net-end"><Icon name="network" size={26} /><span>{source}</span></div>
          <div className="nx-net-paths">
            {PATHS.map((path) => {
              const up = node.metrics[path.up];
              const tone: Tone = up === undefined ? "off" : up === 0 ? "error" : "ok";
              const key = `${node.node_id}/${path.id}`;
              return (
                <button key={path.id} type="button" className="nx-net-path" data-tone={tone} aria-expanded={chosen === key}
                  onClick={() => setChosen(chosen === key ? "" : key)}>
                  <span className="nx-net-name">{texts[path.up]}</span>
                  <span className="nx-net-line" aria-hidden="true" />
                  <span className="nx-net-state">{up === undefined ? DASH : up === 0 ? texts.down : texts.up}</span>
                </button>
              );
            })}
          </div>
          <div className="nx-net-end"><Icon name="node" size={26} /><span>{node.node_id}{node.simulated ? ` (${texts.simulated})` : ""}</span></div>
          <div className="nx-net-detail">
            <Facts items={[
              { icon: "clock", label: texts.sync_error_us, value: figure(node.metrics.sync_error_us) },
              { icon: "branch", label: texts.path_differential_ms, value: figure(node.metrics.path_differential_ms) },
              ...PATHS.filter((path) => chosen === `${node.node_id}/${path.id}`).map((path) => (
                { icon: "warn" as const, label: texts[path.missed], value: figure(node.metrics[path.missed]) }
              )),
            ]} />
          </div>
        </li>
      ))}
    </ul>
  );
}
