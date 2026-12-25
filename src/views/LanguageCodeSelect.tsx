// NEXUSWAVE-STUDIO - the language identification code of RDS, chosen among every code, with a search box.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Language } from "../locales/index";
import { hexCode, LANGUAGE_WORDS, languageChoices, languageCodeName } from "../rds/languageCodes";

/** The value is the two hexadecimal digits of the settings file, empty when no code is sent. */
export function LanguageCodeSelect({ label, value, screen, hint, onChange }: {
  label: string;
  value: string;
  screen: Language;
  hint: string;
  onChange: (value: string) => void;
}) {
  const [search, setSearch] = useState("");
  const all = languageChoices(screen);
  const found = search.trim() === "" ? all : languageChoices(screen, search);
  const chosen = value === "" ? null : parseInt(value, 16);
  // The chosen code stays in the list, whatever is searched, and so does one read from a file that has no name.
  const kept = chosen === null || found.some((item) => item.code === chosen) ? [] : [{ code: chosen, name: languageCodeName(chosen, screen) }];
  return (
    <div className="nx-rds-field">
      <label>
        {label}
        <select name="lic" value={chosen === null ? "" : hexCode(chosen)} aria-describedby="rds-hint-lic"
          onChange={(event) => { setSearch(""); onChange(event.target.value); }}>
          <option value="">-</option>
          {[...kept, ...found].map((item) => <option key={item.code} value={hexCode(item.code)}>{item.name} ({hexCode(item.code)})</option>)}
        </select>
      </label>
      <input type="search" value={search} aria-label={`${label}: ${LANGUAGE_WORDS[screen].search}`} placeholder={LANGUAGE_WORDS[screen].search}
        onChange={(event) => setSearch(event.target.value)} />
      <small id="rds-hint-lic">{hint}</small>
    </div>
  );
}
