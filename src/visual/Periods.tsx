// NEXUSWAVE-STUDIO - periods of time drawn as a strip, the share of each name, and one card for each.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState, type ReactNode } from "react";
import { paletteOf, segments, shares, type Period } from "./model";
import { Bar } from "./parts";

export function Strip<T extends Period>({ label, items, from, to, name, describe, shareLabel }: {
  label: string; items: readonly T[]; from: number; to: number; name: (item: T) => string; describe: (item: T) => string; shareLabel?: string;
}) {
  const list = segments(items, from, to);
  if (list.length === 0) return null;
  return (
    <div className="nx-strip">
      <svg viewBox="0 0 100 16" preserveAspectRatio="none" role="img" aria-label={label}>
        <rect className="nx-weekline-track" x="0" y="0" width="100" height="16" />
        {list.map((segment, index) => (
          <rect key={index} className="nx-weekline-block" data-colour={paletteOf(name(segment.item))} x={segment.left} y="0" width={Math.max(0.4, segment.width)} height="16">
            <title>{describe(segment.item)}</title>
          </rect>
        ))}
      </svg>
      {shareLabel === undefined ? null : (
        <ul className="nx-shares" aria-label={shareLabel}>
          {shares(list, name).map((share) => (
            <li key={share.name}>
              <span className="nx-dot" data-colour={paletteOf(share.name)} aria-hidden="true" />
              <span>{share.name}</span>
              <Bar share={share.percent / 100} />
              <strong>{share.percent} %</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Cards shown in parts: the first ones, and the rest when asked for. */
export function Cards<T>({ items, first = 8, more, render, label }: { items: readonly T[]; first?: number; more: string; render: (item: T) => ReactNode; label: string }) {
  const [shown, setShown] = useState(first);
  return (
    <>
      <ul className="nx-events" aria-label={label}>{items.slice(0, shown).map(render)}</ul>
      {items.length > shown ? <button type="button" onClick={() => setShown(shown + 40)}>{more} ({items.length - shown})</button> : null}
    </>
  );
}
