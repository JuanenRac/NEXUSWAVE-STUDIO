// NEXUSWAVE-STUDIO - remembers the chosen theme and language in this browser.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
// This is the only file of the console that writes to the storage of the browser, and it keeps those two choices only.

import { isChoice, SYSTEM, THEMES } from "./catalogue";

export const THEME_KEY = "nexuswave.studio.theme";
export type Store = Pick<Storage, "getItem" | "setItem">;

function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** True when the system asks for more contrast; then the console follows the system until a theme is chosen. */
function moreContrast(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-contrast: more)").matches;
}

/** The theme chosen before, or else the dark brand theme. */
export function loadChoice(store: Store | null = browserStore(), contrast: boolean = moreContrast()): string {
  const first = contrast ? SYSTEM : THEMES[0].id;
  try {
    const saved = store?.getItem(THEME_KEY);
    return isChoice(saved) ? saved : first;
  } catch {
    return first;
  }
}

/** A browser that refuses to store keeps the choice until the page is closed. */
export function saveChoice(choice: string, store: Store | null = browserStore()): void {
  if (!isChoice(choice)) return;
  try {
    store?.setItem(THEME_KEY, choice);
  } catch {
    return;
  }
}

export const LANGUAGE_KEY = "nexuswave.studio.language";

/** The language chosen before in this browser, or null; whoever reads it checks that it is one of the console. */
export function loadLanguage(store: Store | null = browserStore()): string | null {
  try {
    return store?.getItem(LANGUAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveLanguage(language: string, store: Store | null = browserStore()): void {
  try {
    store?.setItem(LANGUAGE_KEY, language);
  } catch {
    return;
  }
}
