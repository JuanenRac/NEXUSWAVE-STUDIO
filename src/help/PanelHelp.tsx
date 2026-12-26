// NEXUSWAVE-STUDIO - the help of one section, closed until asked for, and the drawing of the section in the corner of its panel.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Language } from "../locales/index";
import { Icon } from "../visual/Icon";
import { TOPIC_ICONS } from "../visual/topics";
import { HELP_TEXTS, helpTopic, type Topic } from "./help";

export function PanelHelp({ topic, language }: { topic: Topic; language: Language }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {topic === "start" ? null : <span className="nx-panel-mark" data-topic={topic}><Icon name={TOPIC_ICONS[topic]} size={24} /></span>}
      <details className="nx-help" onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary><Icon name="help" size={15} />{HELP_TEXTS[language].panel}</summary>
        {/* Written only while open: a closed help does not repeat on the page what the section says. */}
        {open ? helpTopic(language, topic).body.map((paragraph, index) => <p key={index}>{paragraph}</p>) : null}
      </details>
    </>
  );
}
