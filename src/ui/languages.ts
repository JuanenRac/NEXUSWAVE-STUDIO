// NEXUSWAVE-UI - the eight languages by their own name, for a language selector.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

/** Each language written in itself: the person looking for it may not read the one on screen. */
export const LANGUAGE_NAMES = {
  en: "English",
  es: "Español",
  de: "Deutsch",
  fr: "Français",
  it: "Italiano",
  ja: "日本語",
  zh: "中文",
  pt: "Português",
};
export type Language = keyof typeof LANGUAGE_NAMES;
