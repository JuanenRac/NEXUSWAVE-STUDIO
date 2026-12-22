// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { refreshInterval } from "./config";
import { failureState, type LoadState } from "./loadState";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { Chain } from "./views/Chain";
import { ThemePicker } from "./theme/ThemePicker";
import { Overview } from "./views/Overview";
import { ReadToken } from "./views/ReadToken";
import { Updates } from "./views/Updates";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [nodesState, setNodesState] = useState<LoadState>("loading");
  const [chain, setChain] = useState<ChainStatus>({ simulated: false, nodes: [] });
  const [chainState, setChainState] = useState<LoadState>("loading");
  // Memory only: reloading the page asks for it again.
  const [token, setToken] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const texts = LANGUAGES[language];

  useEffect(() => {
    let active = true;
    // A token that the server refuses is dropped at once: sending it again would count as another wrong one.
    const failed = (failure: unknown): LoadState => {
      const state = failureState(failure);
      if (state === "unauthorized") {
        setRefused(true);
        // What was read with a token is not left on the screen.
        setNodes([]);
        setChain({ simulated: false, nodes: [] });
        if (token !== null) setToken(null);
      }
      return state;
    };
    const load = () => {
      void fetchNodes(fetch, token).then(
        (list) => {
          if (!active) return;
          setNodes(list);
          setNodesState("ready");
        },
        (failure) => active && setNodesState(failed(failure)),
      );
      void fetchChain(fetch, token).then(
        (status) => {
          if (!active) return;
          setChain(status);
          setChainState("ready");
        },
        (failure) => active && setChainState(failed(failure)),
      );
    };
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token]);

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
        <ThemePicker language={language} />
      </header>
      {refused || token !== null ? <ReadToken inUse={token !== null} onChange={setToken} texts={texts} /> : null}
      <Overview nodes={nodes} state={nodesState} texts={texts} />
      <Chain chain={chain} state={chainState} texts={texts} />
      <Updates texts={texts} />
    </main>
  );
}
