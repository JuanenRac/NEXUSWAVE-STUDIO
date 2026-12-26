// NEXUSWAVE-STUDIO - main and backup chain: selected leg, health of the legs, orders by hand and history. It never switches RF on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Session } from "../api/accounts";
import { LEGS, releaseChain, selectLeg, unlockChain, type Chain, type Redundancy as Data } from "../api/redundancy";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { STATE_TEXT, type LoadState } from "../loadState";
import { LoadNotice } from "../ui/components/LoadNotice";
import { Panel } from "../ui/components/Panel";
import { EVENT_TEXT, HEALTH_TEXT, LEG_TEXT, LOCK_TEXT, orderFailure } from "./operationFormat";
import { OPERATION_TEXTS } from "./operationText";
import { CONSOLE_TEXTS } from "./consoleText";
import { describeReason, reasonText } from "./reasonText";
import { Icon } from "../visual/Icon";
import { LegMap } from "../visual/LegMap";
import { Facts } from "../visual/parts";
import { VISUAL_TEXTS } from "../visual/text";

export const HISTORY_SHOWN = 20;

interface Props {
  data: Data;
  state: LoadState;
  session: Session | null;
  language: Language;
  texts: Texts;
}

export function Redundancy({ data, state, session, language, texts }: Props) {
  const t = OPERATION_TEXTS[language];
  const c = CONSOLE_TEXTS[language];
  const [problem, setProblem] = useState<unknown>(null);
  // An observer reads; the server refuses its orders, so the controls are not offered.
  const operator = session !== null && session.role !== "observer" ? session : null;
  const time = (ms: number): string => new Date(ms).toLocaleString(language);
  // The next refresh shows the result.
  const run = (work: Promise<unknown>) => {
    setProblem(null);
    void work.catch((failure: unknown) => setProblem(failure));
  };

  const view = (chain: Chain) => (
    <article key={chain.chain_id} className="nx-chain-node">
      <h3><Icon name="branch" />{chain.chain_id}</h3>
      <LegMap chain={chain} name={(leg) => t[LEG_TEXT[leg]]} output={VISUAL_TEXTS[language].output} />
      <Facts items={[
        { icon: "branch", label: t.active, value: t[LEG_TEXT[chain.active]] },
        { icon: chain.mode === "manual" ? "user" : "processing", label: t.mode, value: chain.mode === "manual" ? t.manual : t.automatic },
        ...(chain.locks.length === 0 ? [] : [{ icon: "lock" as const, label: t.locks, value: chain.locks.map((lock) => t[LOCK_TEXT[lock]]).join(", "), tone: "warn" as const }]),
        ...(chain.last_switch_ms === undefined ? [] : [{ icon: "clock" as const, label: t.lastSwitch, value: time(chain.last_switch_ms) }]),
      ]} />
      <div className="nx-legs">
        {chain.legs.map((leg) => (
          <section key={leg.leg} className="nx-leg" data-health={leg.health} data-active={leg.leg === chain.active || undefined} aria-label={t[LEG_TEXT[leg.leg]]}>
            <h4>
              {t[LEG_TEXT[leg.leg]]}
              {leg.leg === chain.active ? <span className="nx-chip" data-state="ok">{c.inUse}</span> : null}
            </h4>
            <p className="nx-leg-health">{t.health}: {t[HEALTH_TEXT[leg.health]]} - {leg.usable ? t.usable : t.notUsable}</p>
            {leg.reasons.length === 0 ? null : (
              <ul aria-label={c.reasons}>
                {leg.reasons.map((reason) => <li key={reason}>{reasonText(reason, language)}</li>)}
              </ul>
            )}
          </section>
        ))}
      </div>
      {operator === null ? null : (
        <p>
          {LEGS.map((leg) => (
            <button key={leg} type="button" onClick={() => run(selectLeg(chain.chain_id, leg, operator.token))}>
              {leg === "main" ? t.useMain : t.useBackup}
            </button>
          ))}
          {chain.mode === "manual" ? <button type="button" onClick={() => run(releaseChain(chain.chain_id, operator.token))}>{t.release}</button> : null}
          {chain.locks.length === 0 ? null : <button type="button" onClick={() => run(unlockChain(chain.chain_id, operator.token))}>{t.unlock}</button>}
        </p>
      )}
      {chain.events.length === 0 ? null : (
        <details>
          <summary>{t.history}</summary>
          <ul className="nx-events">
            {[...chain.events].reverse().slice(0, HISTORY_SHOWN).map((event) => (
              <li key={event.sequence} className="nx-event" data-tone={event.kind === "locked" || event.kind === "no_usable_standby" ? "warn" : undefined}>
                <Icon name={event.kind === "switch" ? "branch" : event.kind.startsWith("override") ? "user" : event.kind.includes("lock") ? "lock" : "info"} size={22} />
                <strong>{t[EVENT_TEXT[event.kind]]}{event.leg === undefined ? "" : ` - ${t[LEG_TEXT[event.leg]]}`}</strong>
                <span>{describeReason(event.reason, language)}{event.by === undefined ? "" : ` - ${event.by}`}</span>
                <span className="nx-event-time">{time(event.time_ms)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </article>
  );

  return (
    <Panel id="redundancy" title={t.title} busy={state === "loading"}>
      <PanelHelp topic="redundancy" language={language} />
      {data.simulated ? <p role="note">{texts.simulatedData}</p> : null}
      <p role="note">{t.selectionOnly}</p>
      {state === "ready" ? (data.chains.length === 0 ? <p>{t.none}</p> : null) : <LoadNotice state={state} text={texts[STATE_TEXT[state]]} />}
      {problem === null ? null : <p role="alert">{orderFailure(problem, t)}</p>}
      {data.chains.map(view)}
    </Panel>
  );
}
