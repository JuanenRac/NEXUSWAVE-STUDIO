// NEXUSWAVE-STUDIO - one reading with its drawing and name.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { ReactNode } from "react";
import { Icon, type IconName } from "../visual/Icon";

interface Props {
  label: string;
  value: string;
  note?: string;
  level?: "ok" | "warn";
  icon?: IconName;
  /** When given, the whole card opens the section the reading comes from. */
  onOpen?: () => void;
  children?: ReactNode;
}

export function Tile({ label, value, note, level, icon, onOpen, children }: Props) {
  const inside = (
    <>
      {icon === undefined ? null : <span className="nx-tile-icon"><Icon name={icon} size={22} /></span>}
      <span className="nx-tile-name">{label}</span>
      <span className="nx-tile-value">{value}</span>
      {children}
      {note === undefined ? null : <span className="nx-tile-note">{note}</span>}
    </>
  );
  return onOpen === undefined
    ? <div className="nx-tile" data-level={level}>{inside}</div>
    : <button type="button" className="nx-tile nx-tile-button" data-level={level} onClick={onOpen}>{inside}</button>;
}
