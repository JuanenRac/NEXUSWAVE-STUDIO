// NEXUSWAVE-STUDIO - the FM band drawn as a dial from 87.5 to 108 MHz, with a needle for the carrier and marks for other frequencies.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { MouseEvent } from "react";

export const BAND = { from: 87.5, to: 108 } as const;
const at = (mhz: number): number => 20 + ((Math.min(BAND.to, Math.max(BAND.from, mhz)) - BAND.from) / (BAND.to - BAND.from)) * 560;

/** The frequency under a point of the drawing, to the tenth. */
export function frequencyAt(x: number): number {
  const mhz = BAND.from + ((x - 20) / 560) * (BAND.to - BAND.from);
  return Math.round(Math.min(107.9, Math.max(87.6, mhz)) * 10) / 10;
}

interface Props {
  label: string;
  /** The frequency of the carrier. */
  needle?: number;
  marks?: readonly number[];
  /** Pressing the band asks to add that frequency; pressing a mark, to take it away. */
  onAdd?: (mhz: number) => void;
  onRemove?: (mhz: number) => void;
}

export function FmDial({ label, needle, marks = [], onAdd, onRemove }: Props) {
  const press = (event: MouseEvent<SVGRectElement>) => {
    const box = event.currentTarget.ownerSVGElement!.getBoundingClientRect();
    onAdd?.(frequencyAt(((event.clientX - box.left) / box.width) * 600));
  };
  return (
    <svg className="nx-dial" viewBox="0 0 600 76" role="group" aria-label={`${label}${needle === undefined ? "" : `: ${needle} MHz`}`}>
      <rect className="nx-dial-face" x="1" y="1" width="598" height="74" rx="12" />
      {Array.from({ length: 42 }, (_, index) => 87.5 + index * 0.5).map((mhz) => (
        <path key={mhz} className="nx-dial-tick" d={`M${at(mhz)} 46v${mhz % 1 === 0 ? 10 : 5}`} />
      ))}
      {[88, 92, 96, 100, 104, 108].map((mhz) => <text key={mhz} x={at(mhz)} y="70" textAnchor="middle">{mhz}</text>)}
      {onAdd === undefined ? null : <rect className="nx-dial-hit" x="20" y="8" width="560" height="56" onClick={press} />}
      {marks.map((mhz, index) => (
        <g key={`${mhz}-${index}`} className="nx-dial-mark" data-press={onRemove === undefined ? undefined : ""}
          {...(onRemove === undefined ? {} : {
            role: "button", tabIndex: 0, "aria-label": `${mhz} MHz`, onClick: () => onRemove(mhz),
            onKeyDown: (event: { key: string; preventDefault: () => void }) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), onRemove(mhz)),
          })}>
          <title>{`${mhz} MHz`}</title>
          <path d={`M${at(mhz)} 46V24`} />
          <circle cx={at(mhz)} cy="20" r="6" />
        </g>
      ))}
      {needle === undefined || !Number.isFinite(needle) ? null : (
        <g className="nx-dial-needle">
          <path d={`M${at(needle)} 60V8`} />
          <text x={Math.min(540, Math.max(60, at(needle)))} y="20" textAnchor={at(needle) > 300 ? "end" : "start"} dx={at(needle) > 300 ? -8 : 8}>{needle} MHz</text>
        </g>
      )}
    </svg>
  );
}
