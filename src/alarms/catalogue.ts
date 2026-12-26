// NEXUSWAVE-STUDIO - title and action of an alarm code in the language of the screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
// catalogue.json is a copy of alarm_codes.json of NEXUSWAVE-CORE: change it there.

import catalogue from "./catalogue.json" with { type: "json" };
import type { Language } from "../locales/index";

interface Entry {
  severity: string;
  text: Record<Language, { title: string; action: string }>;
}

export const CATALOGUE: Record<string, Entry> = catalogue;

/** A code that is not in the catalogue has the words the server sent with it, or is shown as it is, with no action. */
export function alarmText(code: string, language: Language, sent: { title?: string; action?: string } = {}): { title: string; action: string } {
  return Object.hasOwn(CATALOGUE, code) ? CATALOGUE[code].text[language] : { title: sent.title ?? code, action: sent.action ?? "" };
}
