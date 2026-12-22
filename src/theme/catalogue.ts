// NEXUSWAVE-STUDIO - the colour themes: the brand one (white, silver and blue) and the others.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import data from "./themes.json";

export type Mode = "dark" | "light";
export type Family = "nexuswave" | "silver" | "ocean" | "forest" | "amber" | "violet" | "ruby" | "graphite" | "contrast";
export type Colors = Record<"bg" | "panel" | "line" | "text" | "muted" | "accent" | "onAccent" | "ok" | "warn" | "error", string>;
export type Theme = { id: string; family: Family; mode: Mode; highContrast: boolean; colors: Colors };

export const THEMES = data as readonly Theme[];
/** Not a theme of its own: the brand theme that matches what the system asks for. */
export const SYSTEM = "system";

export type SystemWish = { light: boolean; moreContrast: boolean };

export function isChoice(value: unknown): value is string {
  return value === SYSTEM || THEMES.some((theme) => theme.id === value);
}

/** The theme to paint for a choice; an unknown one behaves as "system". */
export function resolveTheme(choice: string, wish: SystemWish): Theme {
  const chosen = THEMES.find((theme) => theme.id === choice);
  if (chosen) return chosen;
  const mode = wish.light ? "light" : "dark";
  const id = wish.moreContrast ? `contrast-${mode}` : wish.light ? "nexuswave-light" : "nexuswave";
  return THEMES.find((theme) => theme.id === id) as Theme;
}

/** `onAccent` -> `--nx-on-accent`. */
export function cssVariable(name: string): string {
  return `--nx-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}
