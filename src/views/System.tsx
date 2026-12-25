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

/** Hands a text to the browser as a file, without sending it anywhere. */
function save(name: string, content: string): void {
  const address = URL.createObjectURL(new Blob([content], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
  URL.revokeObjectURL(address);
}

export function System({ language, session }: { language: Language; session: Session | null }) {
  const texts = SYSTEM_TEXTS[language];
  const [open, setOpen] = useState(false);
  // Memory only, like the other tokens.
  const [typed, setTyped] = useState<string | null>(null);
  const account = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const token = account ?? typed;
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

  const rows: [string, string | null][] =
    summary === null
      ? []
      : [
          [texts.version, summary.version],
          [texts.uptime, summary.uptimeS === null ? null : duration(summary.uptimeS)],
          [texts.memory, summary.memoryFree === null || summary.memoryTotal === null ? null : `${megabytes(summary.memoryFree)} / ${megabytes(summary.memoryTotal)}`],
          [texts.disk, summary.diskFree === null || summary.diskTotal === null ? null : `${megabytes(summary.diskFree)} / ${megabytes(summary.diskTotal)}`],
          [texts.temperature, summary.temperatureC === null ? null : `${summary.temperatureC.toFixed(1)} °C`],
          [texts.storage, summary.storage],
          [texts.mqtt, summary.mqtt],
          [texts.updates, summary.updates],
        ];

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
              <button type="button" onClick={() => run(async () => save("nexuswave-diagnostics.json", await api!.diagnostics()))}>{texts.diagnostics}</button>{" "}
              {summary?.restart ? <button type="button" onClick={restart}>{texts.restart}</button> : null}
            </p>
          )}
          {message !== null ? <p role="alert">{texts[message]}</p> : null}
          {rows.length > 0 ? (
            <ul>
              {rows.map(([label, value]) => (
                <li key={label}>
                  <span>{label}</span> <span>{value ?? "\u2014"}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {summary !== null && !summary.restart ? <p>{texts.restartOff}</p> : null}
          {token !== null ? <p>{texts.diagnosticsNote}</p> : null}
          {lines !== null ? (
            <>
              <h3>{texts.logs}</h3>
              <pre className="nx-log" tabIndex={0}>{lines.join("\n")}</pre>
              <button type="button" onClick={() => save("nexuswave-server.log", `${lines.join("\n")}\n`)}>{texts.saveLogs}</button>
            </>
          ) : null}
        </>
      )}
    </DisclosurePanel>
  );
}
