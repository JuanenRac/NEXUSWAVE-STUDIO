// NEXUSWAVE-STUDIO - a week as seven bars of 24 hours with a block for each slot. Choosing a block shows what it says.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import { dayBars, paletteOf } from "./model";

export interface Slot {
  from: string;
  to: string;
  /** What names the colour. */
  key: string;
  /** What the block says when chosen or read aloud. */
  text: string;
}

const HOURS = [0, 6, 12, 18, 24];

export function Week({ label, days }: { label: string; days: readonly { name: string; slots: readonly Slot[] }[] }) {
  const [chosen, setChosen] = useState<string | null>(null);
  return (
    <div className="nx-weekline" role="group" aria-label={label}>
      <div className="nx-weekline-hours" aria-hidden="true">{HOURS.map((hour) => <span key={hour}>{String(hour).padStart(2, "0")}</span>)}</div>
      {days.map((day) => (
        <div key={day.name} className="nx-weekline-day">
          <span className="nx-weekline-name">{day.name}</span>
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" role="group" aria-label={day.name}>
            <rect className="nx-weekline-track" x="0" y="0" width="100" height="20" />
            {HOURS.slice(1, -1).map((hour) => <rect key={hour} className="nx-weekline-mark" x={(hour / 24) * 100} y="0" width="0.2" height="20" />)}
            {day.slots.flatMap((slot, index) => dayBars(slot.from, slot.to).map((bar, part) => {
              const text = `${day.name} ${slot.from}-${slot.to} ${slot.text}`;
              return (
                <rect key={`${index}-${part}`} className="nx-weekline-block" data-colour={paletteOf(slot.key)} x={bar.left} y="1" width={bar.width} height="18" rx="0.6"
                  role="button" tabIndex={0} aria-label={text} onClick={() => setChosen(text)}
                  onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && (event.preventDefault(), setChosen(text))}>
                  <title>{text}</title>
                </rect>
              );
            }))}
          </svg>
        </div>
      ))}
      {chosen === null ? null : <p className="nx-weekline-chosen" role="status">{chosen}</p>}
    </div>
  );
}
