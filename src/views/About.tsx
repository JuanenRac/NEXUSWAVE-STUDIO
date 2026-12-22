// NEXUSWAVE-STUDIO - built-in help and what is running.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import packageInfo from "../../package.json";
import type { Language } from "../locales/index";
import { SYSTEM_TEXTS } from "./systemText";

export function About({ language }: { language: Language }) {
  const texts = SYSTEM_TEXTS[language];
  const [open, setOpen] = useState(false);
  return (
    <section className="nx-panel">
      <h2 className="nx-title">{texts.help}</h2>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? texts.hide : texts.show}</button>
      {!open ? null : (
        <>
          <p>{texts.helpOverview}</p>
          <p>{texts.helpAccounts}</p>
          <p>{texts.helpUpdates}</p>
          <p>{texts.helpSystem}</p>
          <p>{texts.studioVersion}: {packageInfo.version}</p>
          <p>{texts.author}: JuanenRac (Electro Hobby 3D). {texts.license}: GPL-3.0-or-later.</p>
          <p>{texts.untested}</p>
        </>
      )}
    </section>
  );
}
