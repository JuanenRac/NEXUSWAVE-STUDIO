// NEXUSWAVE-STUDIO - remembers the chosen theme in this browser.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
// This is the only file of the console that writes to the storage of the browser, and it keeps the name of a theme only.

import { isChoice, SYSTEM } from "./catalogue";

export const THEME_KEY = "nexuswave.studio.theme";
export type Store = Pick<Storage, "getItem" | "setItem">;

function browserStore(): Store | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadChoice(store: Store | null = browserStore()): string {
  try {
    const saved = store?.getItem(THEME_KEY);
    return isChoice(saved) ? saved : SYSTEM;
  } catch {
    return SYSTEM;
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
