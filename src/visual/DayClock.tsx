// NEXUSWAVE-STUDIO - today as a clock of 24 hours: the slots of the timetable around it and a hand at the time of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import { dayBars, paletteOf } from "./model";
import type { Slot } from "./Week";

const RADIUS = 70;
const LENGTH = 2 * Math.PI * RADIUS;

/** `now` is written as hours and minutes. */
export function DayClock({ label, now, slots, centre }: { label: string; now: string | null; slots: readonly Slot[]; centre: string }) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [hours, minutes] = (now ?? "").split(":").map(Number);
  const angle = Number.isFinite(hours) && Number.isFinite(minutes) ? ((hours * 60 + minutes) / 1440) * 360 : null;
  return (
    <figure className="nx-clock">
      <svg viewBox="0 0 200 200" width="200" height="200" role="group" aria-label={label}>
        <circle className="nx-clock-track" cx="100" cy="100" r={RADIUS} />
        {slots.flatMap((slot, index) => dayBars(slot.from, slot.to).map((bar, part) => {
          const text = `${slot.from}-${slot.to} ${slot.text}`;
          return (
            <circle key={`${index}-${part}`} className="nx-clock-slot" data-colour={paletteOf(slot.key)} cx="100" cy="100" r={RADIUS}
              strokeDasharray={`${(bar.width / 100) * LENGTH} ${LENGTH}`} strokeDashoffset={-(bar.left / 100) * LENGTH} transform="rotate(-90 100 100)"
              onClick={() => setChosen(text)}>
              <title>{text}</title>
            </circle>
          );
        }))}
        {Array.from({ length: 24 }, (_, hour) => <path key={hour} className="nx-clock-tick" d={hour % 6 === 0 ? "M100 44v9" : "M100 44v4"} transform={`rotate(${hour * 15} 100 100)`} />)}
        {[0, 6, 12, 18].map((hour) => (
          <text key={hour} className="nx-clock-hour" x={[100, 188, 100, 12][hour / 6]} y={[14, 104, 196, 104][hour / 6]} textAnchor="middle">{String(hour).padStart(2, "0")}</text>
        ))}
        {angle === null ? null : <path className="nx-clock-hand" d="M100 78V24" transform={`rotate(${angle} 100 100)`} />}
        <text className="nx-clock-centre" x="100" y="98" textAnchor="middle">{now ?? "\u2014"}</text>
        <text className="nx-clock-name" x="100" y="118" textAnchor="middle">{centre}</text>
      </svg>
      {chosen === null ? null : <figcaption role="status">{chosen}</figcaption>}
    </figure>
  );
}
