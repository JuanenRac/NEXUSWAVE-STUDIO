// NEXUSWAVE-STUDIO - the main and backup legs going into one output: the line in use moves, the colour is the health of the leg.
// The cards below say the same in words.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Chain } from "../api/redundancy";
import type { Tone } from "./model";
import { ICONS } from "./Icon";

const TONE: Record<Chain["legs"][number]["health"], Tone> = { ok: "ok", degraded: "warn", failed: "error", unknown: "off" };

export function LegMap({ chain, name, output }: { chain: Chain; name: (leg: Chain["legs"][number]["leg"]) => string; output: string }) {
  return (
    <svg className="nx-legmap" viewBox="0 0 320 120" role="img" aria-label={`${output}: ${name(chain.active)}`}>
      {chain.legs.map((leg, index) => {
        const y = index === 0 ? 30 : 90;
        const active = leg.leg === chain.active;
        return (
          <g key={leg.leg} data-tone={TONE[leg.health]} data-active={active || undefined}>
            <path className="nx-legmap-line" d={`M110 ${y}C185 ${y} 175 60 250 60`} />
            <rect x="4" y={y - 18} width="106" height="36" rx="10" />
            <text x="57" y={y + 5} textAnchor="middle">{name(leg.leg)}</text>
          </g>
        );
      })}
      <g className="nx-legmap-out">
        <circle cx="276" cy="60" r="26" />
        <path transform="translate(264 48)" d={ICONS.tx} />
        <text x="276" y="104" textAnchor="middle">{output}</text>
      </g>
    </svg>
  );
}
