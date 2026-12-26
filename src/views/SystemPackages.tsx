// NEXUSWAVE-STUDIO - the Debian packages of the machine: look, see the list, upgrade exactly that list.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ApiError } from "../api/client";
import type { SystemStatus, UpdateApi } from "../api/update";
import { refreshInterval } from "../config";
import type { Language, Texts } from "../locales/index";
import { useSimulatedSource } from "../simulated";
import { PACKAGE_TEXTS } from "./packagesText";
import { packageProblem } from "./updateText";

export function SystemPackages({ api, language, texts, onRefused }: {
  api: UpdateApi; language: Language; texts: Texts;
  /** A refused token is handled by the panel that holds it. */
  onRefused: (failure: unknown) => void;
}) {
  const words = PACKAGE_TEXTS[language];
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useSimulatedSource(status?.simulated === true);

  const failed = useCallback((failure: unknown) => {
    if (failure instanceof ApiError && (failure.status === 401 || failure.status === 429)) onRefused(failure);
    else setProblem(packageProblem(failure, language, texts));
  }, [language, texts, onRefused]);

  const load = useCallback(async () => {
    try {
      setStatus(await api.systemStatus());
    } catch (failure) {
      // A server without this route: the section is not shown.
      if (failure instanceof ApiError && failure.status === 404) setStatus(null);
      else failed(failure);
    }
  }, [api, failed]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => clearInterval(timer);
  }, [load]);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await work();
      await load();
    } catch (failure) {
      failed(failure);
    } finally {
      setBusy(false);
    }
  };

  if (status === null) return null;
  const report = status.report;
  const running = busy || report?.state === "running";
  const upgradable = report !== null && report.state === "done" && report.digest !== "" && report.blocked === null;

  const upgrade = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const confirm = String(new FormData(event.currentTarget).get("systemConfirm") ?? "").trim();
    if (report !== null) void run(() => api.systemUpgrade(report.digest, confirm));
  };

  return (
    <section data-testid="system-packages">
      <h3>{words.title}</h3>
      {problem !== null ? <p role="alert">{problem}</p> : null}
      {!status.enabled ? <p>{words.off}</p> : (
        <>
          <p>{words.note}</p>
          <button type="button" disabled={running} onClick={() => void run(() => api.systemCheck())}>{words.look}</button>
          {report !== null ? (
            <>
              {report.state === "running" ? <p role="status">{words.working}</p> : null}
              {report.error !== null ? <p role="status">{packageProblem(new ApiError(409, report.error), language, texts)}</p> : null}
              {report.state === "done" && report.packages.length === 0 ? <p role="status">{report.action === "upgrade" ? words.upgraded : words.none}</p> : null}
              {report.packages.length > 0 ? (
                <>
                  <p>{words.waiting}: {report.packages.length}</p>
                  <ul>
                    {report.packages.map((item) => <li key={item.name}>{item.name}: {item.from ?? "-"} → {item.to}</li>)}
                  </ul>
                </>
              ) : null}
              {report.blocked !== null ? <p>{packageProblem(new ApiError(409, report.blocked), language, texts)}</p> : null}
              {report.rebootRequired ? <p>{words.reboot}</p> : null}
              {upgradable ? (
                <form onSubmit={upgrade} key={report.digest}>
                  <label>{words.typeSystem} <input name="systemConfirm" autoComplete="off" spellCheck={false} required /></label>{" "}
                  <button type="submit" disabled={running}>{words.upgrade}</button>
                </form>
              ) : null}
              {report.log.length > 0 ? (
                <details>
                  <summary>{words.log}</summary>
                  <pre>{report.log.join("\n")}</pre>
                </details>
              ) : null}
            </>
          ) : null}
        </>
      )}
    </section>
  );
}
