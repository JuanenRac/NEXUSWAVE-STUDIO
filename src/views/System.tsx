// NEXUSWAVE-STUDIO - health, log, diagnostics and restart of the server (administrator or technician).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { Session } from "../api/accounts";
import { ApiError, cleanToken } from "../api/client";
import { SystemApi, type Summary } from "../api/system";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import { DisclosurePanel } from "../ui/components/Panel";
import { duration, megabytes, SYSTEM_TEXTS, systemFailure, type SystemTexts } from "./systemText";
import { SecretInput } from "./SecretInput";
import { CONSOLE_TEXTS } from "./consoleText";
import { saveFile } from "./saveFile";
import { filterLog, HOT_C, LOG_LEVELS, usedShare, type Share } from "./systemFormat";
import { Tile } from "./Tile";
import type { IconName } from "../visual/Icon";
import { ratio } from "../visual/model";
import { Ring } from "../visual/parts";

const LOG_TEXT = { info: "logInfo", warn: "logWarn", error: "logError" } as const;

export function System({ active, language, session }: { active: boolean; language: Language; session: Session | null }) {
  const texts = SYSTEM_TEXTS[language];
  const c = CONSOLE_TEXTS[language];
  const [chosen, setOpen] = useState<boolean | null>(null);
  const [level, setLevel] = useState("");
  const [search, setSearch] = useState("");
  // Memory only, like the other tokens.
  const [typed, setTyped] = useState<string | null>(null);
  const account = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const token = account ?? typed;
  // Whoever may read it sees it on arrival; closing it is remembered while the page lasts.
  const open = chosen ?? (active && account !== null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [lines, setLines] = useState<string[] | null>(null);
  const [message, setMessage] = useState<keyof SystemTexts | null>(null);
  const api = useMemo(() => (token === null ? null : new SystemApi(token)), [token]);

  const failed = useCallback((failure: unknown) => {
    setMessage(systemFailure(failure));
    // A refused token is not sent again: each try counts as a wrong one.
    if (failure instanceof ApiError && failure.status === 401) setTyped(null);
  }, []);

  const run = useCallback(
    (work: () => Promise<void>) => {
      setMessage(null);
      void work().catch(failed);
    },
    [failed],
  );

  const load = useCallback(() => {
    if (api !== null) run(async () => setSummary(await api.summary()));
  }, [api, run]);

  // What was read with one token is not shown after it is gone.
  useEffect(() => {
    setSummary(null);
    setLines(null);
  }, [token]);
  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const useToken = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = cleanToken(String(new FormData(event.currentTarget).get("system") ?? ""));
    event.currentTarget.reset();
    if (value !== null) setTyped(value);
  };

  const restart = () => {
    if (api === null || !window.confirm(texts.restartAsk)) return;
    run(async () => {
      await api.restart();
      setMessage("restarting");
    });
  };

  const memory = summary === null ? null : usedShare(summary.memoryTotal, summary.memoryFree);
  const disk = summary === null ? null : usedShare(summary.diskTotal, summary.diskFree);
  const amounts = (free: number | null, total: number | null): string => (free === null || total === null ? "\u2014" : `${megabytes(free)} / ${megabytes(total)}`);
  const used = (icon: IconName, label: string, value: string, share: Share | null) => (
    <Tile icon={icon} label={label} value={value} level={share?.high ? "warn" : undefined} note={share === null ? undefined : `${c.used}: ${share.percent} %`}>
      {share === null ? null : <meter min={0} max={100} high={89} optimum={0} value={share.percent} aria-label={`${label}: ${c.used}`} />}
    </Tile>
  );
  const shownLines = lines === null ? null : filterLog(lines, level, search);

  return (
    <DisclosurePanel id="system" title={texts.system} open={open} onToggle={() => setOpen(!open)} showText={texts.show} hideText={texts.hide}>
      {!open ? null : (
        <>
          <PanelHelp topic="system" language={language} />
          {token === null ? (
            <form onSubmit={useToken} autoComplete="off">
              <label>
                {texts.token} <SecretInput name="system" autoComplete="off" spellCheck={false} required />
              </label>{" "}
              <button type="submit">{texts.use}</button>
            </form>
          ) : (
            <p>
              {account === null ? <button type="button" onClick={() => setTyped(null)}>{texts.forget}</button> : null}{" "}
              <button type="button" onClick={load}>{texts.refresh}</button>{" "}
              <button type="button" onClick={() => run(async () => setLines(await api!.logs()))}>{texts.showLogs}</button>{" "}
              <button type="button" onClick={() => run(async () => saveFile("nexuswave-diagnostics.json", await api!.diagnostics()))}>{texts.diagnostics}</button>{" "}
              {summary?.restart ? <button type="button" onClick={restart}>{texts.restart}</button> : null}
            </p>
          )}
          {message !== null ? <p role="alert">{texts[message]}</p> : null}
          {summary === null ? null : (
            <>
            <div className="nx-rings">
              {memory === null ? null : <Ring share={memory.percent / 100} value={`${memory.percent} %`} label={texts.memory} tone={memory.high ? "warn" : "ok"} />}
              {disk === null ? null : <Ring share={disk.percent / 100} value={`${disk.percent} %`} label={texts.disk} tone={disk.high ? "warn" : "ok"} />}
              {summary.temperatureC === null ? null : <Ring share={ratio(summary.temperatureC, 100)} value={`${summary.temperatureC.toFixed(0)} \u00b0C`} label={texts.temperature} tone={summary.temperatureC >= HOT_C ? "warn" : "ok"} />}
            </div>
            <div className="nx-tiles nx-system">
              <Tile icon="version" label={texts.version} value={summary.version ?? "\u2014"} />
              <Tile icon="clock" label={texts.uptime} value={summary.uptimeS === null ? "\u2014" : duration(summary.uptimeS)} />
              {used("memory", texts.memory, amounts(summary.memoryFree, summary.memoryTotal), memory)}
              {used("disk", texts.disk, amounts(summary.diskFree, summary.diskTotal), disk)}
              <Tile icon="temp" label={texts.temperature} value={summary.temperatureC === null ? "\u2014" : `${summary.temperatureC.toFixed(1)} \u00b0C`}
                level={summary.temperatureC === null ? undefined : summary.temperatureC >= HOT_C ? "warn" : "ok"} />
              <Tile icon="disk" label={texts.storage} value={summary.storage ?? "\u2014"} />
              <Tile icon="broker" label={texts.mqtt} value={summary.mqtt ?? "\u2014"} />
              <Tile icon="update" label={texts.updates} value={summary.updates ?? "\u2014"} />
            </div>
            </>
          )}
          {summary !== null && !summary.restart ? <p>{texts.restartOff}</p> : null}
          {token !== null ? <p>{texts.diagnosticsNote}</p> : null}
          {lines !== null && shownLines !== null ? (
            <>
              <h3>{texts.logs}</h3>
              <div className="nx-history-filters">
                <label>
                  {c.level}
                  <select value={level} onChange={(event) => setLevel(event.target.value)}>
                    <option value="">{c.allLevels}</option>
                    {LOG_LEVELS.map((item) => <option key={item} value={item}>{c[LOG_TEXT[item]]}</option>)}
                  </select>
                </label>
                <label>{c.search} <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
              </div>
              {shownLines.length === 0 ? <p className="nx-empty">{c.noMatch}</p> : <pre className="nx-log" tabIndex={0}>{shownLines.join("\n")}</pre>}
              <button type="button" onClick={() => saveFile("nexuswave-server.log", `${lines.join("\n")}\n`)}>{texts.saveLogs}</button>
            </>
          ) : null}
        </>
      )}
    </DisclosurePanel>
  );
}
