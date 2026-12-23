// NEXUSWAVE-UI - the language selector of a header.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { LANGUAGE_NAMES, type Language } from "../languages";

export function LanguagePicker(props: { label: string; language: Language; onChange: (language: Language) => void }) {
  return (
    <label>
      {props.label}{" "}
      <select value={props.language} onChange={(event) => props.onChange(event.target.value as Language)}>
        {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
          <option key={code} value={code} lang={code}>{name}</option>
        ))}
      </select>
    </label>
  );
}
