// NEXUSWAVE-STUDIO - new firmware for a node: a verified image, then one node, named, with its certificate.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { ApiError, type NodeState } from "../api/client";
import { MAX_IMAGE_BYTES, NodeFirmwareApi, type FirmwareStatus } from "../api/nodeFirmware";
import { signatureHeader } from "../api/update";
import { refreshInterval } from "../config";
import type { Language, Texts } from "../locales/index";
import { useSimulatedSource } from "../simulated";
import { FIRMWARE_TEXTS } from "./nodeFirmwareText";
import { SecretInput } from "./SecretInput";
import { firmwareProblem } from "./updateText";

export function NodeFirmware({ token, account, nodes, language, texts, onRefused }: {
  token: string;
  /** Whether a failure of the role is possible: only an administrator sends. */
  account: boolean;
  nodes: NodeState[]; language: Language; texts: Texts;
  onRefused: (failure: unknown) => void;
}) {
  const words = FIRMWARE_TEXTS[language];
  const api = useMemo(() => new NodeFirmwareApi(token), [token]);
  const [status, setStatus] = useState<FirmwareStatus | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useSimulatedSource(status?.simulated === true);

  const failed = useCallback((failure: unknown) => {
    if (failure instanceof ApiError && (failure.status === 401 || failure.status === 429)) onRefused(failure);
    else setProblem(firmwareProblem(failure, language, texts));
  }, [language, texts, onRefused]);

  const load = useCallback(async () => {
    try {
      setStatus(await api.status());
    } catch (failure) {
      if (failure instanceof ApiError && failure.status === 404) setStatus(null);
      // Only an administrator or a technician may look: the panel above already says so.
      else if (!(account && failure instanceof ApiError && failure.status === 403)) failed(failure);
    }
  }, [api, account, failed]);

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
  const { plan, job } = status;
  const running = busy || job?.state === "running";

  const upload = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const image = data.get("image");
    const signature = data.get("imageSignature");
    if (!(image instanceof File) || !(signature instanceof File)) return;
    void run(async () => {
      if (image.size > MAX_IMAGE_BYTES) throw new ApiError(413, "too_large");
      const header = signatureHeader(await signature.text());
      if (header === null) throw new ApiError(400, "bad_signature_file");
      await api.upload(image, header);
    });
  };

  const fromFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    const field = event.currentTarget.form?.elements.namedItem("certificate");
    // A certificate is a few lines; anything large is not one.
    if (file !== undefined && file.size <= 16_384 && field instanceof HTMLTextAreaElement) field.value = await file.text();
  };

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const password = String(data.get("nodePassword") ?? "");
    // The password does not stay on the page, whatever the answer.
    const secret = form.elements.namedItem("nodePassword");
    if (secret instanceof HTMLInputElement) secret.value = "";
    if (plan === null) return;
    void run(() => api.send({
      plan: plan.id, node_id: value("nodeId"), confirm: value("nodeConfirm"), host: value("host"), port: Number(value("port")),
      fingerprint: value("fingerprint"), certificate: value("certificate"), password,
    }));
  };

  return (
    <section data-testid="node-firmware">
      <h3>{words.title}</h3>
      {problem !== null ? <p role="alert">{problem}</p> : null}
      {!status.enabled ? <p>{words.off}</p> : (
        <>
          {!status.keyConfigured ? <p>{words.noKey}</p> : null}
          <form onSubmit={upload}>
            <label>{words.image} <input type="file" name="image" accept=".bin" required /></label>{" "}
            <label>{words.signature} <input type="file" name="imageSignature" accept=".json" required /></label>{" "}
            <button type="submit" disabled={running}>{words.upload}</button>
          </form>
          {plan !== null ? (
            <form onSubmit={send} key={plan.id} autoComplete="off">
              <p>{words.ready}: {plan.component} {plan.version} ({plan.board}, {plan.size} B, SHA-256 {plan.sha256.slice(0, 16)}…)</p>
              <label>{words.node} <input name="nodeId" list="nx-firmware-nodes" spellCheck={false} required /></label>{" "}
              <datalist id="nx-firmware-nodes">{nodes.map((node) => <option key={node.node_id} value={node.node_id} />)}</datalist>
              <label>{words.host} <input name="host" inputMode="decimal" spellCheck={false} required /></label>{" "}
              <label>{words.port} <input name="port" type="number" min={1} max={65535} defaultValue={443} required /></label>{" "}
              <label>{words.fingerprint} <input name="fingerprint" spellCheck={false} size={40} required /></label>{" "}
              <label>{words.certificate} <textarea name="certificate" rows={6} cols={66} spellCheck={false} required /></label>{" "}
              <label>{words.certificateFile} <input type="file" accept=".pem,.crt,.cer" onChange={(event) => void fromFile(event)} /></label>{" "}
              <label>{words.password} <SecretInput name="nodePassword" autoComplete="off" required /></label>{" "}
              <label>{words.confirm} <input name="nodeConfirm" spellCheck={false} required /></label>{" "}
              <button type="submit" disabled={running}>{words.send}</button>
              <p>{words.once}</p>
            </form>
          ) : null}
          {job !== null ? (
            <p role="status">
              {job.nodeId}: {job.component} {job.version} -{" "}
              {job.state === "running" ? words.running : job.state === "done" ? words.done : firmwareProblem(new ApiError(502, job.error ?? "failed"), language, texts)}
            </p>
          ) : null}
          {status.history.length > 0 ? (
            <details>
              <summary>{words.history}</summary>
              <ul>
                {status.history.map((item, index) => (
                  <li key={index}>{item.nodeId} {item.version}: {item.state === "done" ? words.done : firmwareProblem(new ApiError(502, item.error ?? "failed"), language, texts)}</li>
                ))}
              </ul>
            </details>
          ) : null}
        </>
      )}
    </section>
  );
}
