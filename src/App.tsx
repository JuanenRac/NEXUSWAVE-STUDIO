// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import type { Session } from "./api/accounts";
import { fetchAlarms, NO_ALARMS } from "./api/alarms";
import { fetchAutomation, NO_AUTOMATION } from "./api/automation";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { fetchRedundancy, NO_REDUNDANCY } from "./api/redundancy";
import { refreshInterval } from "./config";
import { PanelHelp } from "./help/PanelHelp";
import { failureState, type LoadState } from "./loadState";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { loadLanguage, saveLanguage } from "./theme/store";
import { About } from "./views/About";
import { Alarms } from "./views/Alarms";
import { Automation } from "./views/Automation";
import { Accounts } from "./views/Accounts";
import { Chain } from "./views/Chain";
import { NodeOrders } from "./views/NodeOrders";
import { ThemePicker } from "./theme/ThemePicker";
import { LanguagePicker } from "./ui/components/LanguagePicker";
import { Overview } from "./views/Overview";
import { Rds } from "./views/Rds";
import { ReadToken } from "./views/ReadToken";
import { Redundancy } from "./views/Redundancy";
import { System } from "./views/System";
import { Updates } from "./views/Updates";

export function App() {
  const [language, setLanguage] = useState<Language>(() => pickLanguage(loadLanguage() ?? navigator.language));
  const [nodes, setNodes] = useState<NodeState[]>([]);
  const [nodesState, setNodesState] = useState<LoadState>("loading");
  const [chain, setChain] = useState<ChainStatus>({ simulated: false, nodes: [] });
  const [chainState, setChainState] = useState<LoadState>("loading");
  const [alarms, setAlarms] = useState(NO_ALARMS);
  const [alarmsState, setAlarmsState] = useState<LoadState>("loading");
  const [automation, setAutomation] = useState(NO_AUTOMATION);
  const [automationState, setAutomationState] = useState<LoadState>("loading");
  const [redundancy, setRedundancy] = useState(NO_REDUNDANCY);
  const [redundancyState, setRedundancyState] = useState<LoadState>("loading");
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
        setAlarms(NO_ALARMS);
        setAutomation(NO_AUTOMATION);
        setRedundancy(NO_REDUNDANCY);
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
      void fetchRedundancy(fetch, readWith).then(
        (data) => {
          if (!active) return;
          setRedundancy(data);
          setRedundancyState("ready");
        },
        (failure) => active && setRedundancyState(failed(failure)),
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
        <LanguagePicker label={texts.language} language={language} onChange={(next) => {
            saveLanguage(next);
            setLanguage(next);
          }} />
        <ThemePicker language={language} />
        <PanelHelp topic="start" language={language} />
      </header>
      {gate ? <p key="intro" role="status">{texts.signInFirst}</p> : null}
      {token !== null ? <ReadToken key="token" inUse onChange={useReadToken} texts={texts} /> : null}
      {gate ? null : <Overview key="overview" nodes={nodes} state={nodesState} language={language} texts={texts} />}
      {gate ? null : <Alarms key="alarms" alarms={alarms} state={alarmsState} session={session} language={language} texts={texts} />}
      {gate ? null : <Chain key="chain" chain={chain} state={chainState} language={language} texts={texts} />}
      {gate ? null : <Redundancy key="redundancy" data={redundancy} state={redundancyState} session={session} language={language} texts={texts} />}
      {gate ? null : <NodeOrders key="orders" nodes={nodes} session={session} language={language} />}
      {gate ? null : <Automation key="automation" data={automation} state={automationState} session={session} language={language} texts={texts} />}
      {/* The RDS editor works on a file of this computer; only a signed in person sends it to a node. */}
      <Rds key="rds" language={language} nodes={nodes} session={session} />
      {/* Keyed: it keeps what was typed and its messages when the rest of the page appears around it. */}
      <Accounts key="accounts" language={language} session={session} onSession={setSession} required={gate} />
      {gate ? (
        <details key="read-token" open={tried}>
          <summary>{texts.haveReadToken}</summary>
          {tried ? <p role="alert">{texts.unauthorized}</p> : null}
          <ReadToken inUse={false} onChange={useReadToken} texts={texts} />
        </details>
      ) : null}
      {gate ? null : <Updates key="updates" language={language} texts={texts} session={session} />}
      {gate ? null : <System key="system" language={language} session={session} />}
      <About key="about" language={language} />
    </main>
  );
}
