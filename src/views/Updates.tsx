// NEXUSWAVE-STUDIO - updating the server and Studio (administrator).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useSimulatedSource } from "../simulated";
import { NodeFirmware } from "./NodeFirmware";
import { SystemPackages } from "./SystemPackages";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ApiError, cleanToken, type NodeState } from "../api/client";
import { COMPONENTS, signatureHeader, UpdateApi, type Component, type UpdateStatus } from "../api/update";
import { refreshInterval } from "../config";
import type { Session } from "../api/accounts";
import { PanelHelp } from "../help/PanelHelp";
import type { Language, Texts } from "../locales/index";
import { DisclosurePanel } from "../ui/components/Panel";
import { codeText, failureText } from "./updateText";
import { SecretInput } from "./SecretInput";
import { Icon } from "../visual/Icon";
import { Steps } from "../visual/Steps";

export function Updates({ language, texts, session, nodes }: { language: Language; texts: Texts; session: Session | null; nodes: NodeState[] }) {
  const [open, setOpen] = useState(false);
  // Memory only, like the read token: it is gone when the page is closed or reloaded.
  const [typed, setToken] = useState<string | null>(null);
  // An administrator or a technician who is signed in needs no token; the server refuses what the role does not allow.
  const account = session !== null && (session.role === "admin" || session.role === "technician") ? session.token : null;
  const token = account ?? typed;
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [message, setMessage] = useState<keyof Texts | null>(null);
  const [busy, setBusy] = useState(false);
  useSimulatedSource(status?.simulated === true);
  // What was read with one token is not shown after it is gone.
  useEffect(() => {
    if (token === null) setStatus(null);
  }, [token]);
  const api = useMemo(() => (token === null ? null : new UpdateApi(token)), [token]);

  const failed = useCallback((failure: unknown) => {
    setMessage(failureText(failure));
    // A refused token is not sent again: each try counts as a wrong one.
    if (failure instanceof ApiError && (failure.status === 401 || failure.status === 429)) {
      if (failure.code !== "too_soon") {
        setToken(null);
        setStatus(null);
      }
    }
  }, []);

  const load = useCallback(async () => {
    if (api === null) return;
    try {
      setStatus(await api.status());
    } catch (failure) {
      failed(failure);
    }
  }, [api, failed]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), refreshInterval());
    return () => clearInterval(timer);
  }, [load]);

  const run = async (work: () => Promise<keyof Texts | null>) => {
    setBusy(true);
    setMessage(null);
    try {
      setMessage(await work());
      await load();
    } catch (failure) {
      failed(failure);
    } finally {
      setBusy(false);
    }
  };

  const useToken = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = cleanToken(String(new FormData(event.currentTarget).get("admin") ?? ""));
    event.currentTarget.reset();
    setMessage(null);
    if (value !== null) setToken(value);
  };

  const upload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const component = data.get("component") as Component;
    const file = data.get("package");
    const signature = data.get("signature");
    if (api === null || !(file instanceof File) || !(signature instanceof File)) return;
    void run(async () => {
      const header = signatureHeader(await signature.text());
      if (header === null) return "upBadSignature";
      await api.upload(component, file, header);
      return null;
    });
  };

  const install = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const confirm = String(new FormData(event.currentTarget).get("confirm") ?? "").trim();
    const plan = status?.plan;
    if (api === null || !plan) return;
    void run(async () => {
      await api.apply(plan.id, confirm);
      return null;
    });
  };

  const goBack = (component: Component) => {
    if (api === null || !window.confirm(`${texts.upGoBack}: ${component}?`)) return;
    void run(async () => {
      await api.rollback(component, component);
      return null;
    });
  };

  const job = status?.job ?? null;
  const running = busy || job?.state === "running";

  return (
    <DisclosurePanel id="updates" title={texts.updates} open={open} onToggle={() => setOpen(!open)} showText={texts.upShow} hideText={texts.upHide}>
      {!open ? null : (
        <>
          <PanelHelp topic="updates" language={language} />
          {status?.enabled ? (
            <Steps steps={([["update", texts.upCheck], ["shield", texts.upUpload], ["power", texts.upInstall]] as const).map(([icon, label], index) => {
              const at = job?.state === "done" ? 3 : job !== null || status.plan !== null ? 2 : 0;
              return { icon, label, state: job !== null && job.state !== "running" && job.state !== "done" && index === 2 ? "error" : index < at ? "done" : index === at ? "now" : "todo" };
            })} />
          ) : null}
          {token === null ? (
            <form onSubmit={useToken} autoComplete="off">
              <label>
                {texts.upAdminToken} <SecretInput name="admin" autoComplete="off" spellCheck={false} required />
              </label>{" "}
              <button type="submit">{texts.useToken}</button>
              <p>{texts.tokenNote}</p>
            </form>
          ) : account === null ? (
            <button type="button" onClick={() => { setToken(null); setStatus(null); }}>{texts.forgetToken}</button>
          ) : null}
          {message !== null ? <p role="alert">{texts[message]}</p> : null}
          {status !== null && !status.enabled ? <p>{texts.upOff}</p> : null}
          {status?.enabled ? (
            <>
              {status.simulated ? <p>{texts.upSimulated}</p> : null}
              {!status.keyConfigured ? <p>{texts.upNoKey}</p> : null}
              <ul className="nx-components">
                {COMPONENTS.map((component) => {
                  const { installed, previous } = status.components[component];
                  return (
                    <li key={component}>
                      <Icon name={component === "server" ? "broker" : "node"} size={28} />
                      <span>{component}</span> <span>{texts.upInstalled}: {installed ?? "-"}</span>{" "}
                      <button type="button" disabled={running || !status.sources.github || installed === null}
                        onClick={() => void run(async () => ((await api!.check(component)) !== null ? "upUpToDate" : null))}>
                        {texts.upCheck}
                      </button>{" "}
                      {previous !== null && previous !== installed ? (
                        <button type="button" disabled={running} onClick={() => goBack(component)}>{texts.upGoBack} ({previous})</button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {status.sources.package ? (
                <form onSubmit={upload}>
                  <h3>{texts.upFromFile}</h3>
                  <label>
                    {texts.upComponent}{" "}
                    <select name="component">{COMPONENTS.map((component) => <option key={component}>{component}</option>)}</select>
                  </label>{" "}
                  <label>{texts.upPackage} <input type="file" name="package" accept=".tgz" required /></label>{" "}
                  <label>{texts.upSignature} <input type="file" name="signature" accept=".json" required /></label>{" "}
                  <button type="submit" disabled={running}>{texts.upUpload}</button>
                </form>
              ) : null}
              {status.plan !== null ? (
                <form onSubmit={install} key={status.plan.id}>
                  <p>{texts.upReady}: {status.plan.component} {status.plan.current} → {status.plan.version}</p>
                  <label>
                    {texts.upTypeName} ({status.plan.component}) <input name="confirm" autoComplete="off" required />
                  </label>{" "}
                  <button type="submit" disabled={running}>{texts.upInstall}</button>
                </form>
              ) : null}
              {job !== null ? (
                <p role="status">
                  {job.component} {job.from} → {job.version}:{" "}
                  {job.state === "running" ? `${texts.upRunning} (${job.step})` : job.state === "done" ? texts.upDone : texts[codeText(job.error ?? "failed")]}
                </p>
              ) : null}
              {job?.state === "done" && job.component === "studio" ? <p>{texts.upReload}</p> : null}
            </>
          ) : null}
          {api !== null && status !== null ? <SystemPackages api={api} language={language} texts={texts} onRefused={failed} /> : null}
          {token !== null ? <NodeFirmware token={token} account={account !== null} nodes={nodes} language={language} texts={texts} onRefused={failed} /> : null}
        </>
      )}
    </DisclosurePanel>
  );
}
