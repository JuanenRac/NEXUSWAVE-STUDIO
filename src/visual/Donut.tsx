// NEXUSWAVE-STUDIO - a ring cut in parts, with a legend. Choosing a part, when it can be chosen, says which one.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export interface Part {
  key: string;
  label: string;
  value: number;
  /** A state colour, or one of the six of the palette. */
  tone?: "ok" | "warn" | "error";
  colour?: number;
}

const RADIUS = 38;
const LENGTH = 2 * Math.PI * RADIUS;

export function Donut({ parts, label, centre, chosen, onPick }: { parts: readonly Part[]; label: string; centre?: string; chosen?: string; onPick?: (key: string) => void }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  let turned = 0;
  return (
    <div className="nx-donut" role="group" aria-label={label}>
      <svg viewBox="0 0 100 100" width="128" height="128" aria-hidden="true">
        <circle className="nx-donut-track" cx="50" cy="50" r={RADIUS} />
        {total <= 0 ? null : parts.filter((part) => part.value > 0).map((part) => {
          const share = (part.value / total) * LENGTH;
          const drawn = (
            <circle key={part.key} className="nx-donut-part" data-tone={part.tone} data-colour={part.colour} data-faded={chosen !== undefined && chosen !== "" && chosen !== part.key ? "" : undefined}
              cx="50" cy="50" r={RADIUS} strokeDasharray={`${Math.max(0, share - 1)} ${LENGTH}`} strokeDashoffset={-turned} transform="rotate(-90 50 50)"
              onClick={onPick === undefined ? undefined : () => onPick(part.key)} />
          );
          turned += share;
          return drawn;
        })}
        <text x="50" y="57" textAnchor="middle">{centre ?? String(total)}</text>
      </svg>
      <div className="nx-donut-legend">
        {parts.map((part) => {
          const inside = (
            <>
              <span className="nx-dot" data-tone={part.tone} data-colour={part.colour} aria-hidden="true" />
              <span>{part.label}</span>
              <strong>{part.value}</strong>
            </>
          );
          return (
            <div key={part.key}>
              {onPick === undefined ? inside : <button type="button" aria-pressed={chosen === part.key} onClick={() => onPick(part.key)}>{inside}</button>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
