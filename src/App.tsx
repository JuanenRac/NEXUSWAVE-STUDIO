// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "./api/accounts";
import { fetchAlarms, NO_ALARMS } from "./api/alarms";
import { fetchAutomation, NO_AUTOMATION } from "./api/automation";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { refreshInterval } from "./config";
import { failureState, type LoadState } from "./loadState";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { About } from "./views/About";
import { Alarms } from "./views/Alarms";
import { Automation } from "./views/Automation";
import { Accounts } from "./views/Accounts";
import { Chain } from "./views/Chain";
import { ThemePicker } from "./theme/ThemePicker";
import { LanguagePicker } from "./ui/components/LanguagePicker";
import { Overview } from "./views/Overview";
import { Rds } from "./views/Rds";
import { ReadToken } from "./views/ReadToken";
import { System } from "./views/System";
import { Updates } from "./views/Updates";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [nodesState, setNodesState] = useState<LoadState>("loading");
  const [chain, setChain] = useState<ChainStatus>({ simulated: false, nodes: [] });
  const [chainState, setChainState] = useState<LoadState>("loading");
  const [alarms, setAlarms] = useState(NO_ALARMS);
  const [alarmsState, setAlarmsState] = useState<LoadState>("loading");
  const [automation, setAutomation] = useState(NO_AUTOMATION);
  const [automationState, setAutomationState] = useState<LoadState>("loading");
  // Memory only: reloading the page asks for it again.
  const [token, setToken] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  // Memory only too: an account signed in on this page. Its token also serves for the reads.
  const [session, setSession] = useState<Session | null>(null);
  const readWith = session?.token ?? token;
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
        setAlarms(NO_ALARMS);
        setAutomation(NO_AUTOMATION);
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
      void fetchAlarms(fetch, readWith).then(
        (list) => {
          if (!active) return;
          setAlarms(list);
          setAlarmsState("ready");
        },
        (failure) => active && setAlarmsState(failed(failure)),
      );
      void fetchAutomation(fetch, readWith).then(
        (data) => {
          if (!active) return;
          setAutomation(data);
          setAutomationState("ready");
        },
        (failure) => active && setAutomationState(failed(failure)),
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
        <LanguagePicker label={texts.language} language={language} onChange={setLanguage} />
        <ThemePicker language={language} />
      </header>
      {(refused && session === null) || token !== null ? <ReadToken inUse={token !== null} onChange={setToken} texts={texts} /> : null}
      <Overview nodes={nodes} state={nodesState} texts={texts} />
      <Alarms alarms={alarms} state={alarmsState} session={session} language={language} texts={texts} />
      <Chain chain={chain} state={chainState} texts={texts} />
      <Automation data={automation} state={automationState} session={session} language={language} texts={texts} />
      <Rds language={language} />
      <Accounts language={language} session={session} onSession={setSession} />
      <Updates texts={texts} session={session} />
      <System language={language} session={session} />
      <About language={language} />
    </main>
  );
}
