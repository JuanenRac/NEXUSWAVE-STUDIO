// NEXUSWAVE-STUDIO - the theme selector of the header.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Language } from "../locales/index";
import { cssVariable, resolveTheme, SYSTEM, THEMES, type Theme } from "./catalogue";
import { loadChoice, saveChoice } from "./store";
import { THEME_TEXTS, themeName } from "./texts";

function apply(theme: Theme): void {
  const root = document.documentElement;
  for (const [name, value] of Object.entries(theme.colors)) root.style.setProperty(cssVariable(name), value);
  root.style.colorScheme = theme.mode;
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.colors.bg);
}

export function ThemePicker({ language }: { language: Language }) {
  const [choice, setChoice] = useState(loadChoice);
  const texts = THEME_TEXTS[language];

  useEffect(() => {
    const light = window.matchMedia("(prefers-color-scheme: light)");
    const contrast = window.matchMedia("(prefers-contrast: more)");
    const paint = () => apply(resolveTheme(choice, { light: light.matches, moreContrast: contrast.matches }));
    paint();
    light.addEventListener("change", paint);
    contrast.addEventListener("change", paint);
    return () => {
      light.removeEventListener("change", paint);
      contrast.removeEventListener("change", paint);
    };
  }, [choice]);

  const groups = [
    { label: texts.groupDark, themes: THEMES.filter((theme) => !theme.highContrast && theme.mode === "dark") },
    { label: texts.groupLight, themes: THEMES.filter((theme) => !theme.highContrast && theme.mode === "light") },
    { label: texts.groupContrast, themes: THEMES.filter((theme) => theme.highContrast) },
  ];
  return (
    <label>
      {texts.theme}{" "}
      <select
        value={choice}
        onChange={(event) => {
          saveChoice(event.target.value);
          setChoice(event.target.value);
        }}
      >
        <option value={SYSTEM}>{texts.system}</option>
        {groups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.themes.map((theme) => (
              <option key={theme.id} value={theme.id}>{themeName(theme, texts)}</option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
