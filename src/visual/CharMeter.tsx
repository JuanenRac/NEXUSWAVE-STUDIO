// NEXUSWAVE-STUDIO - how much of the room of a text is used, as cells for short texts and a bar for long ones.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { Bar } from "./parts";

export function CharMeter({ used, max }: { used: number; max: number }) {
  const tone = used > max ? "error" : used === max ? "warn" : "ok";
  return (
    <span className="nx-chars" data-tone={tone} aria-hidden="true">
      {max <= 8
        ? Array.from({ length: max }, (_, index) => <i key={index} data-on={index < used ? "" : undefined} />)
        : <Bar share={used / max} tone={tone} />}
      <b>{used}/{max}</b>
    </span>
  );
}
