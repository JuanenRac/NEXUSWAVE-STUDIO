// NEXUSWAVE-STUDIO - one reading with its name, and a mark when it is simulated.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

export function Tile({ label, value, note, level, simulated }: { label: string; value: string; note?: string; level?: "ok" | "warn"; simulated?: string }) {
  return (
    <div className="nx-tile" data-level={level}>
      <span className="nx-tile-name">{label}</span>
      <span className="nx-tile-value">{value}</span>
      {note === undefined ? null : <span className="nx-tile-note">{note}</span>}
      {simulated === undefined ? null : <span className="nx-tile-sim">{simulated}</span>}
    </div>
  );
}
