// NEXUSWAVE-STUDIO - the help of one section, closed until asked for.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Language } from "../locales/index";
import { HELP_TEXTS, helpTopic, type Topic } from "./help";

export function PanelHelp({ topic, language }: { topic: Topic; language: Language }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="nx-help" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>{HELP_TEXTS[language].panel}</summary>
      {/* Written only while open: a closed help does not repeat on the page what the section says. */}
      {open ? helpTopic(language, topic).body.map((paragraph, index) => <p key={index}>{paragraph}</p>) : null}
    </details>
  );
}
