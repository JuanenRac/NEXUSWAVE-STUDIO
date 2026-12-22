// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "./api/accounts";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { refreshInterval } from "./config";
import { failureState, type LoadState } from "./loadState";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { loadLanguage, saveLanguage } from "./theme/store";
import { Accounts } from "./views/Accounts";
import { Chain } from "./views/Chain";
import { ThemePicker } from "./theme/ThemePicker";
import { Overview } from "./views/Overview";
import { ReadToken } from "./views/ReadToken";
import { Updates } from "./views/Updates";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(loadLanguage() ?? navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [nodesState, setNodesState] = useState<LoadState>("loading");
  const [chain, setChain] = useState<ChainStatus>({ simulated: false, nodes: [] });
  const [chainState, setChainState] = useState<LoadState>("loading");
  // Memory only: reloading the page asks for it again.
  const [token, setToken] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  // Memory only too: an account signed in on this page. Its token also serves for the reads.
  const [session, setSession] = useState<Session | null>(null);
  const readWith = session?.token ?? token;
  const texts = LANGUAGES[language];
  // The server asks who is reading and nothing has been given yet: signing in comes first.
  const gate = refused && session === null && token === null;
  // A read token was typed and the server did not take it.
  const [tried, setTried] = useState(false);
  const useReadToken = (value: string | null) => {
    setTried(value !== null);
    setToken(value);
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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
        if (session !== null) setSession(null);
        else if (token !== null) setToken(null);
      }
      return state;
    };
    const load = () => {
      void fetchNodes(fetch, readWith).then(
        (list) => {
          if (!active) return;
          setNodes(list);
          setNodesState("ready");
        },
        (failure) => active && setNodesState(failed(failure)),
      );
      void fetchChain(fetch, readWith).then(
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
  }, [readWith]);

  return (
    <main>
      <header>
        <h1 className="nx-title">NEXUSWAVE Studio</h1>
        <label>
          {texts.language}{" "}
          <select value={language} onChange={(event) => {
              saveLanguage(event.target.value);
              setLanguage(event.target.value as Language);
            }}>
            {Object.keys(LANGUAGES).map((code) => (
              <option key={code} value={code}>{code}</option>
            ))}
          </select>
        </label>
        <ThemePicker language={language} />
      </header>
      {gate ? <p key="intro" role="status">{texts.signInFirst}</p> : null}
      {token !== null ? <ReadToken key="token" inUse onChange={useReadToken} texts={texts} /> : null}
      {gate ? null : <Overview key="overview" nodes={nodes} state={nodesState} texts={texts} />}
      {gate ? null : <Chain key="chain" chain={chain} state={chainState} texts={texts} />}
      {/* Keyed: it keeps what was typed and its messages when the rest of the page appears around it. */}
      <Accounts key="accounts" language={language} session={session} onSession={setSession} required={gate} />
      {gate ? (
        <details key="read-token" open={tried}>
          <summary>{texts.haveReadToken}</summary>
          {tried ? <p role="alert">{texts.unauthorized}</p> : null}
          <ReadToken inUse={false} onChange={useReadToken} texts={texts} />
        </details>
      ) : null}
      {gate ? null : <Updates key="updates" texts={texts} session={session} />}
    </main>
  );
}
