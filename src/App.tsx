// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { refreshInterval } from "./config";
import { failureState, type LoadState } from "./loadState";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { Chain } from "./views/Chain";
import { Overview } from "./views/Overview";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [nodesState, setNodesState] = useState<LoadState>("loading");
  const [chain, setChain] = useState<ChainStatus>({ simulated: false, nodes: [] });
  const [chainState, setChainState] = useState<LoadState>("loading");
  const texts = LANGUAGES[language];

  useEffect(() => {
    let active = true;
    const load = () => {
      void fetchNodes().then(
        (list) => {
          if (!active) return;
          setNodes(list);
          setNodesState("ready");
        },
        (failure) => active && setNodesState(failureState(failure)),
      );
      void fetchChain().then(
        (status) => {
          if (!active) return;
          setChain(status);
          setChainState("ready");
        },
        (failure) => active && setChainState(failureState(failure)),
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
      <Overview nodes={nodes} state={nodesState} texts={texts} />
      <Chain chain={chain} state={chainState} texts={texts} />
    </main>
  );
}
