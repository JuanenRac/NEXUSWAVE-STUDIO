// NEXUSWAVE-STUDIO - pairing a phone by QR and letting the apps find the server: the two switches and the QR.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "../api/accounts";
import { ApiError } from "../api/client";
import { cleanOrigin, fetchPairing, makePairingCode, pairingText, savePairing, type PairingCode, type PairingSettings } from "../api/pairing";
import { PanelHelp } from "../help/PanelHelp";
import { Locked } from "../visual/Locked";
import type { Language } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { PAIRING_TEXTS } from "./pairingText";
import { QrCode } from "./QrCode";

export function Pairing({ active, session, language }: { active: boolean; session: Session | null; language: Language }) {
  const t = PAIRING_TEXTS[language];
  const reader = session !== null && (session.role === "admin" || session.role === "technician") ? session : null;
  const admin = session?.role === "admin" ? session : null;
  const [data, setData] = useState<PairingSettings | null>(null);
  const [problem, setProblem] = useState<"noService" | "failed" | null>(null);
  const [message, setMessage] = useState<"failed" | "badAddress" | "expired" | null>(null);
  const [address, setAddress] = useState<string>(() => (typeof window === "undefined" ? "" : window.location.origin));
  const [made, setMade] = useState<PairingCode | null>(null);
  const token = reader?.token ?? null;

  useEffect(() => {
    // A code is not left on a screen nobody is looking at.
    setMade(null);
    setMessage(null);
    if (!active || token === null) return;
    let current = true;
    void fetchPairing(token).then(
      (found) => {
        if (!current) return;
        setData(found);
        setProblem(null);
      },
      (failure: unknown) => {
        if (!current) return;
        setData(null);
        // A server from before pairing has no such route.
        setProblem(failure instanceof ApiError && failure.status === 404 ? "noService" : "failed");
      },
    );
    return () => {
      current = false;
    };
  }, [active, token]);

  useEffect(() => {
    if (made === null) return;
    const timer = setTimeout(() => {
      setMade(null);
      setMessage("expired");
    }, Math.max(0, made.expires_at_ms - Date.now()));
    return () => clearTimeout(timer);
  }, [made]);

  const change = (switches: { pairing?: boolean; discovery?: boolean }) => {
    if (admin === null) return;
    setMessage(null);
    void savePairing(switches, admin.token).then(
      (found) => {
        setData(found);
        if (!found.pairing) setMade(null);
      },
      () => setMessage("failed"),
    );
  };

  const make = (event: FormEvent) => {
    event.preventDefault();
    if (admin === null) return;
    const origin = cleanOrigin(address);
    setMade(null);
    if (origin === null) return setMessage("badAddress");
    setMessage(null);
    void makePairingCode(origin, admin.token).then(setMade, () => setMessage("failed"));
  };

  // A QR of this size holds 213 bytes: a very long host name does not fit.
  const text = made === null ? null : pairingText(made);
  const fits = text !== null && text.length <= 213;

  return (
    <Panel id="pairing" title={t.title}>
      <PanelHelp topic="pairing" language={language} />
      {reader === null ? <Locked>{t.signIn}</Locked> : problem !== null ? <p role="alert">{t[problem]}</p> : data === null ? <p className="nx-empty">{"\u2026"}</p> : (
        <>
          <p>
            <label>
              <input type="checkbox" name="pairing" checked={data.pairing} disabled={admin === null} onChange={(event) => change({ pairing: event.target.checked })} /> {t.pairing}
            </label>
          </p>
          <p>
            <label>
              <input type="checkbox" name="discovery" checked={data.discovery} disabled={admin === null} onChange={(event) => change({ discovery: event.target.checked })} /> {t.discovery}
            </label>
          </p>
          <dl>
            <dt>{t.fingerprint}</dt>
            <dd data-testid="pairing-fingerprint">{data.cert_fingerprint ?? t.noFingerprint}</dd>
          </dl>
          {data.kept ? null : <p role="note">{t.memoryOnly}</p>}
          {admin === null ? <Locked>{t.adminOnly}</Locked> : data.pairing ? (
            <form onSubmit={make}>
              <label>
                {t.address}
                <input type="url" name="origin" value={address} maxLength={200} onChange={(event) => { setAddress(event.target.value); setMade(null); }} />
              </label>{" "}
              <button type="submit">{t.make}</button>
              {made === null ? null : <button type="button" onClick={() => setMade(null)}>{t.hide}</button>}
            </form>
          ) : null}
          {made === null || text === null ? null : fits ? (
            <>
              <QrCode value={text} title={t.qrTitle} />
              <p>{t.scan.replace("{time}", new Date(made.expires_at_ms).toLocaleTimeString(language))}</p>
            </>
          ) : <p role="alert">{t.badAddress}</p>}
          {message === null ? null : <p role="status">{t[message]}</p>}
        </>
      )}
    </Panel>
  );
}
