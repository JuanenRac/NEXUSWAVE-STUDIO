// NEXUSWAVE-STUDIO - the sources as inputs of a switch: the one on air is joined to the antenna.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ICONS } from "./Icon";

export function SourceSwitch({ label, sources, on, reserve, armed }: {
  label: string; sources: readonly { id: string; name: string }[]; on: string; reserve: string; armed: boolean;
}) {
  const list = sources.slice(0, 6);
  const height = Math.max(90, list.length * 46 + 10);
  const middle = height / 2;
  return (
    <svg className="nx-switch" viewBox={`0 0 420 ${height}`} role="img" aria-label={`${label}: ${sources.find((source) => source.id === on)?.name ?? on}`}>
      {list.map((source, index) => {
        const y = 6 + index * 46 + (height - 10 - list.length * 46) / 2;
        const state = source.id === on ? "on" : armed && source.id === reserve ? "ready" : "off";
        return (
          <g key={source.id} data-state={state}>
            <path className="nx-switch-line" d={`M160 ${y + 20}C220 ${y + 20} 230 ${middle} 300 ${middle}`} />
            <rect x="4" y={y} width="156" height="40" rx="10" />
            <text x="82" y={y + 25} textAnchor="middle">{source.name}</text>
          </g>
        );
      })}
      <g className="nx-switch-out" transform={`translate(300 ${middle - 30})`}>
        <circle cx="30" cy="30" r="29" />
        <g transform="translate(12 12) scale(1.5)"><path d={ICONS.tx} /></g>
      </g>
    </svg>
  );
}
