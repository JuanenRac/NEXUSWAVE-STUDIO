// NEXUSWAVE-STUDIO - built-in help with a search, and what is running.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import packageInfo from "../../package.json";
import { HELP_TEXTS, searchHelp } from "../help/help";
import type { Language } from "../locales/index";
import { DisclosurePanel } from "../ui/components/Panel";
import { SYSTEM_TEXTS } from "./systemText";

export function About({ language }: { language: Language }) {
  const texts = SYSTEM_TEXTS[language];
  // The area is the help itself: it is open on arrival and can be closed.
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState("");
  const help = HELP_TEXTS[language];
  const searching = query.trim() !== "";
  const found = searchHelp(language, query);
  return (
    <DisclosurePanel id="help" title={texts.help} open={open} onToggle={() => setOpen(!open)} showText={texts.show} hideText={texts.hide}>
      {!open ? null : (
        <>
          <label>
            {help.search} <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          {found.length === 0 ? <p role="status">{help.none}</p> : null}
          {found.map((topic) => (
            // A search opens what it finds; without one each topic is closed until asked for.
            <details className="nx-help" key={`${topic.id} ${searching}`} open={searching}>
              <summary>{topic.title}</summary>
              {topic.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </details>
          ))}
          <p>{texts.studioVersion}: {packageInfo.version}</p>
          <p>{texts.author}: JuanenRac (Electro Hobby 3D). {texts.license}: GPL-3.0-or-later.</p>
          <p>{texts.untested}</p>
        </>
      )}
    </DisclosurePanel>
  );
}
