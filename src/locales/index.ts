// NEXUSWAVE-STUDIO - the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import en from "./en";
import es from "./es";
import de from "./de";
import fr from "./fr";
import it from "./it";
import ja from "./ja";
import zh from "./zh";
import pt from "./pt";

export const LANGUAGES = { en, es, de, fr, it, ja, zh, pt };
export type Language = keyof typeof LANGUAGES;
export type Texts = typeof en;

export function pickLanguage(preferred: string): Language {
  const short = preferred.slice(0, 2).toLowerCase();
  return short in LANGUAGES ? (short as Language) : "en";
}
