// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { refreshInterval } from "./config";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { Chain } from "./views/Chain";
import { Overview } from "./views/Overview";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [failed, setFailed] = useState(false);
  const [chain, setChain] = useState<ChainStatus>({ simulated: false, nodes: [] });
  const [chainFailed, setChainFailed] = useState(false);
  const texts = LANGUAGES[language];

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchNodes().then(
        (list) => {
          if (!active) return;
          setNodes(list);
          setFailed(false);
        },
        () => active && setFailed(true),
      );
      void fetchChain().then(
        (status) => {
          if (!active) return;
          setChain(status);
          setChainFailed(false);
        },
        () => active && setChainFailed(true),
      );
    };
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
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
      <Chain chain={chain} failed={chainFailed} texts={texts} />
    </main>
  );
}
