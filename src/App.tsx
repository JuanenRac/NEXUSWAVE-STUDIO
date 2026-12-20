// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import { fetchNodes, type NodeState } from "./api/client";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { Overview } from "./views/Overview";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [failed, setFailed] = useState(false);
  const texts = LANGUAGES[language];

  useEffect(() => {
    let active = true;
    const load = () =>
      fetchNodes().then(
        (list) => {
          if (!active) return;
          setNodes(list);
          setFailed(false);
        },
        () => active && setFailed(true),
      );
    void load();
    const timer = setInterval(() => void load(), 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <main>
      <header>
        <h1 className="nx-title">NEXUSWAVE Studio</h1>
        <label>
          {texts.language}{" "}
          <select value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
            {Object.keys(LANGUAGES).map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </label>
      </header>
      <Overview nodes={nodes} failed={failed} texts={texts} />
    </main>
  );
}
