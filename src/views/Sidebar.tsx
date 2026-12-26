// NEXUSWAVE-STUDIO - the menu of the areas, by group, each with its icon. The orders to equipment are kept in a group apart.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { LANGUAGES, type Language } from "../locales/index";
import { ACCOUNT_TEXTS } from "./accountText";
import { AUTOMATION_TEXTS } from "./automationText";
import { EMISSION_TEXTS } from "./emissionText";
import { HISTORY_TEXTS } from "./historyText";
import { NAV_TEXTS, type NavTexts } from "./navText";
import { OPERATION_TEXTS } from "./operationText";
import { RDS_TEXTS } from "../rds/text";
import { SHELL_TEXTS } from "./shellText";
import { SYSTEM_TEXTS } from "./systemText";
import { transmitterText } from "./transmitterText";

export const AREAS = ["status", "history", "alarms", "chain", "automation", "emission", "transmitter", "rds", "accounts", "updates", "system", "help", "orders"] as const;
export type Area = (typeof AREAS)[number];
/** What is offered while the server asks who is reading. */
export const GATE_AREAS: readonly Area[] = ["accounts", "rds", "help"];

const GROUPS: readonly { title: keyof NavTexts; areas: readonly Area[] }[] = [
  { title: "monitoring", areas: ["status", "history", "alarms"] },
  { title: "signal", areas: ["chain", "automation", "emission", "transmitter", "rds"] },
  { title: "system", areas: ["accounts", "updates", "system", "help"] },
  { title: "control", areas: ["orders"] },
];

/** One drawing per area, on a 24 by 24 grid, drawn with strokes in the colour of the text. */
const ICONS: Record<Area, string> = {
  status: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  history: "M4 4v16h16M7 15l4-5 3 3 5-7",
  alarms: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  chain: "M2 12h3l2-6 4 12 3-9 2 3h6",
  automation: "M4 6h16v14H4zM4 10h16M8 3v5M16 3v5",
  emission: "M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8",
  transmitter: "M12 9l-5 12M12 9l5 12M9 16h6M12 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM8 11a5 5 0 0 1 0-6M16 5a5 5 0 0 1 0 6",
  rds: "M4 5h16v14H4zM8 10h8M8 14h5",
  accounts: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  updates: "M12 4v11M7 11l5 5 5-5M5 20h14",
  system: "M4 4h16v7H4zM4 13h16v7H4zM7 7.5h.01M7 16.5h.01",
  help: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 16.5h.01",
  orders: "M12 3v9M7.5 6.5a8 8 0 1 0 9 0",
};

export function areaName(area: Area, language: Language): string {
  const names: Record<Area, string> = {
    status: LANGUAGES[language].overview,
    history: HISTORY_TEXTS[language].title,
    alarms: LANGUAGES[language].alarms,
    chain: LANGUAGES[language].chain,
    automation: AUTOMATION_TEXTS[language].title,
    emission: EMISSION_TEXTS[language].title,
    transmitter: transmitterText(language)("area"),
    rds: RDS_TEXTS[language].title,
    accounts: ACCOUNT_TEXTS[language].accounts,
    updates: LANGUAGES[language].updates,
    system: SYSTEM_TEXTS[language].system,
    help: SYSTEM_TEXTS[language].help,
    orders: OPERATION_TEXTS[language].orders,
  };
  return names[area];
}

export function AreaIcon({ area }: { area: Area }) {
  return <svg className="nx-area-icon" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d={ICONS[area]} /></svg>;
}

export function Sidebar({ language, areas, area, onChoose, folded, onFold, alarms = 0 }: { language: Language; areas: readonly Area[]; area: Area; onChoose: (area: Area) => void; folded: boolean; onFold: () => void; alarms?: number }) {
  const shell = SHELL_TEXTS[language];
  const t = NAV_TEXTS[language];
  return (
    <aside className="nx-sidebar">
      <div className="nx-brand">
        <img src="/icon.svg" alt="" width="40" height="40" />
        <div>
          <h1>NEXUS<span>WAVE</span></h1>
          <small>{shell.console}</small>
        </div>
        <button type="button" className="nx-fold" title={folded ? shell.expand : shell.collapse} aria-label={folded ? shell.expand : shell.collapse} aria-expanded={!folded} onClick={onFold}>{folded ? "\u203a" : "\u2039"}</button>
      </div>
      <nav aria-label={t.menu}>
        {GROUPS.map((group) => {
          const shown = group.areas.filter((id) => areas.includes(id));
          return shown.length === 0 ? null : (
            <div key={group.title} className="nx-nav-group" data-group={group.title}>
              <p>{t[group.title]}</p>
              {shown.map((id) => (
                <button key={id} type="button" data-area={id} title={areaName(id, language)} aria-current={id === area ? "page" : undefined} onClick={() => onChoose(id)}>
                  <span className="nx-nav-icon" data-area={id}><AreaIcon area={id} /></span>
                  <span className="nx-nav-name">{areaName(id, language)}</span>
                  {id === "alarms" && alarms > 0 ? <em className="nx-nav-count" aria-hidden="true">{alarms}</em> : null}
                </button>
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
