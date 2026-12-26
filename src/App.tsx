// NEXUSWAVE-STUDIO - main screen.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useRef, useState } from "react";
import type { Session } from "./api/accounts";
import { fetchAlarms, NO_ALARMS } from "./api/alarms";
import { fetchAutomation, NO_AUTOMATION } from "./api/automation";
import { fetchChain, fetchNodes, type ChainStatus, type NodeState } from "./api/client";
import { fetchRedundancy, NO_REDUNDANCY } from "./api/redundancy";
import { meterInterval, refreshInterval } from "./config";
import { PanelHelp } from "./help/PanelHelp";
import { failureState, STATE_TEXT, type LoadState } from "./loadState";
import { LANGUAGES, pickLanguage, type Language } from "./locales/index";
import { loadLanguage, loadMenuFolded, saveLanguage, saveMenuFolded } from "./theme/store";
import { About } from "./views/About";
import { Alarms } from "./views/Alarms";
import { readingOf } from "./views/alarmFormat";
import { Automation } from "./views/Automation";
import { Accounts } from "./views/Accounts";
import { Chain } from "./views/Chain";
import { Emission } from "./views/Emission";
import { PowerSchedule } from "./views/PowerSchedule";
import { SilenceLog } from "./views/SilenceLog";
import { Transmitter } from "./views/Transmitter";
import { usePower } from "./usePower";
import { Glance } from "./views/Glance";
import { History } from "./views/History";
import { NAV_TEXTS } from "./views/navText";
import { AreaIcon, areaName, AREAS, GATE_AREAS, Sidebar, type Area } from "./views/Sidebar";
import { Hero, SignInBrand, StatusBar } from "./views/Frame";
import { NodeOrders } from "./views/NodeOrders";
import { Network } from "./views/Network";
import { Notices } from "./views/Notices";
import { ThemePicker } from "./theme/ThemePicker";
import { SimulatedMark, useAnySimulated } from "./simulated";
import { LanguagePicker } from "./ui/components/LanguagePicker";
import { Overview } from "./views/Overview";
import { Pairing } from "./views/Pairing";
import { Rds } from "./views/Rds";
import { WarningLog } from "./views/WarningLog";
import { useAlerts } from "./rds/useAlerts";
import { WarningBanner } from "./rds/WarningBanner";
import { ReadToken } from "./views/ReadToken";
import { Retention } from "./views/Retention";
import { Redundancy } from "./views/Redundancy";
import { System } from "./views/System";
import { Updates } from "./views/Updates";
import { ratio } from "./visual/model";
import { SignalPath } from "./visual/SignalPath";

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
  const metersShown = useRef(true);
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
    // The chain carries the level meters: it is read often while they are on screen and at the pace of the rest otherwise.
    let chainBusy = false;
    let chainRead = 0;
    const loadChain = () => {
      const pace = metersShown.current && !document.hidden ? meterInterval() : refreshInterval();
      if (chainBusy || Date.now() - chainRead < pace) return;
      chainBusy = true;
      chainRead = Date.now();
      void fetchChain(fetch, readWith, true)
        .then(
          (status) => {
            if (!active) return;
            setChain(status);
            setChainState("ready");
          },
          (failure) => active && setChainState(failed(failure)),
        )
        .finally(() => {
          chainBusy = false;
        });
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
      void fetchAlarms(fetch, readWith, language).then(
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
    void loadChain();
    const timer = setInterval(() => void load(), refreshInterval());
    const chainTimer = setInterval(loadChain, meterInterval());
    return () => {
      active = false;
      clearInterval(timer);
      clearInterval(chainTimer);
    };
  }, [readWith, language]);

  const online = nodes.filter((node) => node.online).length;
  const reported = useAnySimulated();
  const simulated = reported || chain.simulated || chain.nodes.some((node) => node.simulated === true) || redundancy.simulated ||
    automation.state?.simulated === true || alarms.active.some((alarm) => readingOf(alarm.message).simulated);
  const warnings = useAlerts(readWith, !gate);
  // Signing in comes first: until then only what needs no server is offered.
  const areas: readonly Area[] = gate ? GATE_AREAS : AREAS;
  const [chosenArea, setArea] = useState<Area>("status");
  const area = areas.includes(chosenArea) ? chosenArea : areas[0];
  const nav = NAV_TEXTS[language];
  // One node chosen for the transmitter and its timetable.
  const power = usePower(readWith ?? "", !gate && area === "transmitter");
  const [folded, setFolded] = useState(() => loadMenuFolded());
  const fold = () => {
    saveMenuFolded(!folded);
    setFolded(!folded);
  };
  // Read by the timer of the chain without starting it again when the area changes.
  metersShown.current = !gate && (area === "status" || area === "chain");


  return (
    <div className="nx-shell" data-gate={gate ? "" : undefined} data-menu={folded && !gate ? "folded" : undefined}>
      <Sidebar language={language} areas={areas} area={area} onChoose={setArea} folded={folded} onFold={fold} alarms={gate ? 0 : alarms.active.length} />
      <header>
        {gate ? null : <div className="nx-top-title" aria-hidden="true"><AreaIcon area={area} /><span>{areaName(area, language)}</span></div>}
        <div className="nx-status">
          {gate ? null : (
            <>
              <span className="nx-chip" role="status" data-testid="connection" data-state={nodesState === "ready" ? "ok" : "warn"}>
                {nodesState === "ready" ? nav.connected : texts[STATE_TEXT[nodesState]]}
              </span>
              <span className="nx-chip" data-testid="nodes-online">{nav.nodesOnline}: {nodesState === "ready" ? `${online} / ${nodes.length}` : "\u2014"}</span>
              <button type="button" className="nx-chip" data-testid="alarm-count" data-state={alarms.active.length > 0 ? "warn" : undefined} onClick={() => setArea("alarms")}>
                {nav.alarmsCount}: {alarmsState === "ready" ? alarms.active.length : "\u2014"}
              </button>
            </>
          )}
        </div>
        <div className="nx-tools">
          <LanguagePicker label={texts.language} language={language} onChange={(next) => {
              saveLanguage(next);
              setLanguage(next);
            }} />
          <ThemePicker language={language} />
        </div>
      </header>
      <main>
        {gate ? null : <WarningBanner alerts={warnings.alerts} session={session} language={language} onChange={warnings.reload} />}
        {gate && area === "accounts" ? <SignInBrand key="brand" language={language} /> : null}
        <PanelHelp topic="start" language={language} />
        {gate ? <p key="intro" role="status">{texts.signInFirst}</p> : null}
        {/* Every section stays mounted and only the chosen one is shown: what was typed or opened is not lost. */}
        <div key="status" className="nx-area" hidden={area !== "status"}>
          {gate ? null : <Hero language={language} label={nav.nodesOnline} value={nodesState === "ready" ? `${online} / ${nodes.length}` : "\u2014"} tone={nodesState === "ready" && online === nodes.length && nodes.length > 0 ? "ok" : "warn"} share={nodesState === "ready" ? ratio(online, nodes.length) : null} />}
          {gate ? null : <SignalPath id="path" chain={chain} nodes={nodes} token={readWith} active={area === "status"} language={language} texts={texts} onOpen={setArea} />}
          {gate ? null : <Glance nodes={nodes} nodesState={nodesState} alarms={alarms} alarmsState={alarmsState} chain={chain} chainState={chainState} redundancy={redundancy} automation={automation} language={language} texts={texts} onOpen={setArea} />}
          {gate ? null : <Overview nodes={nodes} state={nodesState} alarms={alarms.active} onAlarms={() => setArea("alarms")} language={language} texts={texts} />}
        </div>
        <div key="history" className="nx-area" hidden={area !== "history"}>
          {gate ? null : <History active={area === "history"} token={readWith} language={language} texts={texts} />}
        </div>
        <div key="alarms" className="nx-area" hidden={area !== "alarms"}>
          {gate ? null : <Alarms alarms={alarms} state={alarmsState} session={session} language={language} texts={texts} />}
        </div>
        <div key="chain" className="nx-area" hidden={area !== "chain"}>
          {gate ? null : <SignalPath id="path-chain" chain={chain} nodes={nodes} token={readWith} active={area === "chain"} language={language} texts={texts} onOpen={setArea} />}
          {gate ? null : <Chain chain={chain} state={chainState} language={language} texts={texts} />}
          {gate ? null : <Network active={area === "chain"} token={readWith} session={session} language={language} />}
          {gate ? null : <Redundancy data={redundancy} state={redundancyState} session={session} language={language} texts={texts} />}
        </div>
        <div key="automation" className="nx-area" hidden={area !== "automation"}>
          {gate ? null : <Automation data={automation} state={automationState} session={session} language={language} texts={texts} />}
        </div>
        <div key="emission" className="nx-area" hidden={area !== "emission"}>
          {gate ? null : <Emission automation={automation} state={automationState} active={area === "emission"} token={readWith} session={session} language={language} texts={texts} />}
          {gate ? null : <SilenceLog active={area === "emission"} token={readWith} session={session} language={language} texts={texts} />}
          {gate ? null : <WarningLog active={area === "emission"} token={readWith} language={language} texts={texts} />}
        </div>
        <div key="transmitter" className="nx-area" hidden={area !== "transmitter"}>
          {gate ? null : <Transmitter language={language} nodes={nodes} session={session} token={readWith} power={power} active={area === "transmitter"} />}
          {gate ? null : <PowerSchedule language={language} nodes={nodes} session={session} power={power} />}
        </div>
        {/* The RDS editor works on a file of this computer; only a signed in person sends it to a node. */}
        <div key="rds" className="nx-area" hidden={area !== "rds"}>
          <Rds language={language} nodes={nodes} session={session} alerts={warnings.alerts} onAlerts={warnings.reload} />
        </div>
        <div key="accounts" className="nx-area" hidden={area !== "accounts"}>
          {token !== null ? <ReadToken key="token" inUse onChange={useReadToken} texts={texts} /> : null}
          <Accounts key="accounts" language={language} session={session} onSession={setSession} required={gate} />
          {gate ? (
            <details key="read-token" open={tried}>
              <summary>{texts.haveReadToken}</summary>
              {tried ? <p role="alert">{texts.unauthorized}</p> : null}
              <ReadToken inUse={false} onChange={useReadToken} texts={texts} />
            </details>
          ) : null}
        </div>
        <div key="updates" className="nx-area" hidden={area !== "updates"}>
          {gate ? null : <Updates language={language} texts={texts} session={session} nodes={nodes} />}
        </div>
        <div key="system" className="nx-area" hidden={area !== "system"}>
          {gate ? null : <Retention active={area === "system"} token={readWith} session={session} language={language} texts={texts} />}
          {gate ? null : <Pairing active={area === "system"} session={session} language={language} />}
          {gate ? null : <Notices active={area === "system"} session={session} language={language} />}
          {gate ? null : <System active={area === "system"} language={language} session={session} />}
        </div>
        <div key="help" className="nx-area" hidden={area !== "help"}>
          <About language={language} />
        </div>
        {/* Orders to equipment are kept apart from the rest, at the end of the menu. */}
        <div key="orders" className="nx-area" hidden={area !== "orders"}>
          {gate ? null : <NodeOrders nodes={nodes} session={session} language={language} />}
        </div>
      </main>
      <SimulatedMark shown={!gate && simulated} label={nav.simulated} />
      <StatusBar language={language} linked={!gate && nodesState === "ready"}>
        {session === null ? null : <span className="nx-statusbar-user" data-testid="user">{session.name}</span>}
      </StatusBar>
    </div>
  );
}
