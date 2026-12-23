// NEXUSWAVE-UI - the theme selector of a header.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Language } from "../languages";
import { cssVariable, resolveTheme, SYSTEM, THEMES, type Theme } from "./catalogue";
import { THEME_TEXTS, themeName } from "./texts";

function apply(theme: Theme): void {
  const root = document.documentElement;
  for (const [name, value] of Object.entries(theme.colors)) root.style.setProperty(cssVariable(name), value);
  root.style.colorScheme = theme.mode;
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.colors.bg);
}

/** Where the choice is kept is up to the program: it gives how to read it and how to write it. */
export function ThemePicker({ language, load, save }: { language: Language; load: () => string; save: (choice: string) => void }) {
  const [choice, setChoice] = useState(load);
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
          save(event.target.value);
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
