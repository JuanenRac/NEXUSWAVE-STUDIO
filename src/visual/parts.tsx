// NEXUSWAVE-STUDIO - the small drawings used everywhere: ring gauge, fact cards and horizontal bar.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import type { Tone } from "./model";

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS * 0.75;

/** An open ring filled to a share of the whole. Without a share it stays empty. The text says the value. */
export function Ring({ share, value, label, tone = "ok", size = 112 }: { share: number | null; value: string; label: string; tone?: Tone; size?: number }) {
  return (
    <figure className="nx-ring" data-tone={share === null ? "off" : tone}>
      <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={`${label}: ${value}`}>
        <circle className="nx-ring-track" cx="50" cy="50" r={RADIUS} strokeDasharray={`${LENGTH} 1000`} transform="rotate(135 50 50)" />
        {share === null || share <= 0 ? null : <circle className="nx-ring-fill" cx="50" cy="50" r={RADIUS} strokeDasharray={`${LENGTH * share} 1000`} transform="rotate(135 50 50)" />}
        <text x="50" y="55" textAnchor="middle">{value}</text>
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  );
}

export interface Fact {
  icon: IconName;
  label: string;
  value: ReactNode;
  tone?: Tone;
}

/** Names and values as cards; it stays a list of terms for a screen reader. */
export function Facts({ items }: { items: readonly Fact[] }) {
  return (
    <dl className="nx-facts">
      {items.map((item) => (
        <div key={item.label} className="nx-fact" data-tone={item.tone}>
          <dt><Icon name={item.icon} size={16} />{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A horizontal bar of a share (0 to 1), decorative: the figure is written beside it. */
export function Bar({ share, tone = "ok" }: { share: number; tone?: Tone }) {
  return (
    <svg className="nx-bar" data-tone={tone} viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true">
      <rect className="nx-bar-track" x="0" y="0" width="100" height="6" rx="3" />
      <rect className="nx-bar-fill" x="0" y="0" width={Math.min(100, Math.max(0, share * 100))} height="6" rx="3" />
    </svg>
  );
}

/** A word with its drawing and colour, for a state. */
export function Lamp({ tone, icon, children }: { tone: Tone; icon: IconName; children: ReactNode }) {
  return <span className="nx-lamp" data-tone={tone}><Icon name={icon} size={16} />{children}</span>;
}
