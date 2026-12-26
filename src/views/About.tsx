// NEXUSWAVE-STUDIO - built-in help with a search, and what is running.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import packageInfo from "../../package.json";
import { HELP_TEXTS, searchHelp } from "../help/help";
import type { Language } from "../locales/index";
import { DisclosurePanel } from "../ui/components/Panel";
import { SYSTEM_TEXTS } from "./systemText";
import { Icon } from "../visual/Icon";
import { TOPIC_ICONS } from "../visual/topics";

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
          <div className="nx-help-grid">
            {found.map((topic) => (
              // A search opens what it finds; without one each topic is closed until asked for.
              <details className="nx-help nx-help-card" key={`${topic.id} ${searching}`} open={searching}>
                <summary><Icon name={TOPIC_ICONS[topic.id]} />{topic.title}</summary>
                {topic.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
              </details>
            ))}
          </div>
          <p className="nx-about"><Icon name="version" />{texts.studioVersion}: {packageInfo.version}</p>
          <p className="nx-about"><Icon name="user" />{texts.author}: JuanenRac (Electro Hobby 3D). {texts.license}: GPL-3.0-or-later.</p>
          <p className="nx-about"><Icon name="warn" />{texts.untested}</p>
        </>
      )}
    </DisclosurePanel>
  );
}
