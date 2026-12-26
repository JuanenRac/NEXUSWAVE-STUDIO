// NEXUSWAVE-STUDIO - accounts: signing in, the own account and, by role, the accounts, the audit log and the backup.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AccountApi, PASSWORD_MIN, ROLES, type Account, type AuditEntry, type Role, type Session } from "../api/accounts";
import { ApiError, cleanToken } from "../api/client";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import { DisclosurePanel } from "../ui/components/Panel";
import { ACCOUNT_TEXTS, accountFailure, type AccountText } from "./accountText";
import { QrCode } from "./QrCode";
import { SecretInput } from "./SecretInput";
import { Donut } from "../visual/Donut";
import { Icon } from "../visual/Icon";

interface Props {
  language: Language;
  session: Session | null;
  onSession: (session: Session | null) => void;
  /** Nothing can be seen without signing in: the panel opens by itself. */
  required?: boolean;
}

/** The fields of a form, which is emptied at once: what was typed stays only in the memory of the page. */
function take(event: FormEvent<HTMLFormElement>): (name: string) => string {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  event.currentTarget.reset();
  return (name) => String(data.get(name) ?? "");
}

function download(name: string, content: unknown): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(content)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function Accounts({ language, session, onSession, required = false }: Props) {
  const t = ACCOUNT_TEXTS[language];
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (required) setOpen(true);
  }, [required]);
  const [message, setMessage] = useState<AccountText | null>(null);
  const [busy, setBusy] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  // The administrator token of the server, to make the first account: memory only.
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [audit, setAudit] = useState<{ persistent: boolean; entries: AuditEntry[] } | null>(null);
  const [secret, setSecret] = useState<{ secret: string; uri: string } | null>(null);
  // The recovery codes are answered once: they stay in the memory of the page until the person says they are saved.
  const [codes, setCodes] = useState<string[] | null>(null);
  const [left, setLeft] = useState<number | null>(null);

  const token = session?.token ?? adminToken;
  const api = useMemo(() => new AccountApi(token), [token]);
  const manages = session === null ? adminToken !== null : session.role === "admin";
  const audits = manages || session?.role === "technician";

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } catch (failure) {
      setMessage(accountFailure(failure));
      // A session or a token that the server refuses is dropped: sending it again would count as another wrong one.
      if (failure instanceof ApiError && failure.status === 401 && failure.code === "unauthorized") {
        if (session !== null) onSession(null);
        setAdminToken(null);
      }
    } finally {
      setBusy(false);
    }
  };

  const reload = async () => {
    if (manages) setAccounts(await api.accounts());
    if (audits) setAudit(await api.audit());
    if (session !== null) setLeft(await api.recoveryLeft());
  };

  // What one caller read is not shown to the next; an opened panel reads what the new one may see.
  useEffect(() => {
    setAccounts(null);
    setAudit(null);
    setSecret(null);
    setCodes(null);
    setLeft(null);
    if (open && token !== null) void run(reload);
  }, [token, open]);

  /** An action on the accounts, followed by a fresh list. */
  const act = (work: () => Promise<unknown>) =>
    void run(async () => {
      await work();
      setMessage("done");
      await reload();
    });

  const signIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const form = event.currentTarget;
    void run(async () => {
      try {
        const found = await new AccountApi().login(String(data.get("name") ?? "").trim(), String(data.get("password") ?? ""), String(data.get("code") ?? "").trim());
        form.reset();
        setNeedsCode(false);
        onSession(found);
      } catch (failure) {
        // The name and the password stay typed while the code is asked for.
        if (failure instanceof ApiError && failure.code === "code_required") setNeedsCode(true);
        else form.reset();
        throw failure;
      }
    });
  };

  const useToken = (event: FormEvent<HTMLFormElement>) => {
    const value = cleanToken(take(event)("admin"));
    if (value !== null) setAdminToken(value);
  };

  const password = (name: string, label: string) => (
    <label>
      {label} <SecretInput name={name} autoComplete="off" required minLength={PASSWORD_MIN} meter={PASSWORD_MIN} />
    </label>
  );
  const roleSelect = (value: Role, change?: (role: Role) => void) => (
    <select
      name="role"
      aria-label={t.role}
      disabled={busy}
      {...(change === undefined ? { defaultValue: value } : { value, onChange: (event) => change(event.target.value as Role) })}
    >
      {ROLES.map((role) => <option key={role} value={role}>{t[role]}</option>)}
    </select>
  );

  return (
    <DisclosurePanel id="accounts" title={t.accounts} open={open} onToggle={() => setOpen(!open)} showText={t.show} hideText={t.hide}>
      {!open ? null : (
        <>
          <PanelHelp topic="accounts" language={language} />
          {message !== null ? <p role="alert">{t[message]}</p> : null}
          {session === null ? (
            <>
              <form onSubmit={signIn} autoComplete="off">
                <label>{t.name} <input name="name" autoComplete="off" required /></label>{" "}
                <label>{t.password} <SecretInput name="password" autoComplete="off" required /></label>{" "}
                {needsCode ? <label>{t.codeOrRecovery} <input name="code" autoComplete="one-time-code" required /></label> : null}{" "}
                <button type="submit" disabled={busy}>{t.signIn}</button>
                <p>{t.rules}</p>
              </form>
              {adminToken === null ? (
                <form onSubmit={useToken} autoComplete="off">
                  <label>{t.useAdminToken} <SecretInput name="admin" autoComplete="off" spellCheck={false} required /></label>{" "}
                  <button type="submit">{t.signIn}</button>
                </form>
              ) : (
                <button type="button" onClick={() => setAdminToken(null)}>{t.signOut}</button>
              )}
            </>
          ) : (
            <>
              <p>{t.signedInAs} {session.name} ({t[session.role]}){" "}
                <button type="button" onClick={() => { void new AccountApi(session.token).logout().catch(() => {}); onSession(null); }}>{t.signOut}</button>
              </p>
              <form autoComplete="off" onSubmit={(event) => { const field = take(event); act(() => api.changePassword(field("current"), field("password"))); }}>
                <h3>{t.changePassword}</h3>
                <label>{t.currentPassword} <SecretInput name="current" autoComplete="off" required /></label>{" "}
                {password("password", t.newPassword)}{" "}
                <button type="submit" disabled={busy}>{t.changePassword}</button>
              </form>
              <h3>{t.secondFactor}: {session.totp ? t.on : t.off}</h3>
              <form autoComplete="off" onSubmit={(event) => {
                const value = take(event)("password");
                void run(async () => {
                  if (session.totp) {
                    await api.stopSecondFactor(value);
                    setCodes(null);
                    setLeft(null);
                    onSession({ ...session, totp: false });
                  } else setSecret(await api.startSecondFactor(value));
                });
              }}>
                <label>{t.password} <SecretInput name="password" autoComplete="off" required /></label>{" "}
                <button type="submit" disabled={busy}>{session.totp ? t.turnOff : t.turnOn}</button>
              </form>
              {secret !== null && !session.totp ? (
                <form autoComplete="off" onSubmit={(event) => {
                  const code = take(event)("code").trim();
                  void run(async () => {
                    const issued = await api.confirmSecondFactor(code);
                    if (issued.length > 0) {
                      setCodes(issued);
                      setLeft(issued.length);
                    }
                    setSecret(null);
                    onSession({ ...session, totp: true });
                  });
                }}>
                  <QrCode value={secret.uri} title={t.qrTitle} />
                  <p>{t.secret}: <code>{secret.secret}</code> <a href={secret.uri}>otpauth</a></p>
                  <label>{t.confirmCode} <input name="code" inputMode="numeric" autoComplete="one-time-code" required /></label>{" "}
                  <button type="submit" disabled={busy}>{t.turnOn}</button>
                </form>
              ) : null}
              {codes !== null ? (
                <div>
                  <h3>{t.recoveryTitle}</h3>
                  <p>{t.recoveryIntro}</p>
                  <ul>{codes.map((code) => <li key={code}><code>{code}</code></li>)}</ul>
                  <button type="button" onClick={() => setCodes(null)}>{t.recoverySaved}</button>
                </div>
              ) : null}
              {session.totp && left !== null ? (
                <form autoComplete="off" onSubmit={(event) => {
                  const value = take(event)("password");
                  void run(async () => {
                    const issued = await api.renewRecoveryCodes(value);
                    setCodes(issued);
                    setLeft(issued.length);
                  });
                }}>
                  <p>{t.recoveryLeft}: {left}</p>
                  <label>{t.password} <SecretInput name="password" autoComplete="off" required /></label>{" "}
                  <button type="submit" disabled={busy}>{t.recoveryNew}</button>
                  <p>{t.recoveryNewHint}</p>
                </form>
              ) : null}
            </>
          )}
          {manages ? (
            <>
              <h3>{t.users}</h3>
              <button type="button" disabled={busy} onClick={() => void run(reload)}>{t.refresh}</button>
              {accounts === null || accounts.length === 0 ? null : (
                <Donut label={t.role} parts={ROLES.map((role, index) => ({ key: role, label: t[role], colour: index, value: accounts.filter((account) => account.role === role).length }))} />
              )}
              <ul>
                {(accounts ?? []).map((account) => (
                  <li key={account.name}>
                    <span className="nx-account-name">
                      <span className="nx-account-badge" data-colour={ROLES.indexOf(account.role)}><Icon name={account.totp ? "shield" : "user"} size={20} /></span>
                      {account.name}{account.totp ? ` (${t.secondFactor})` : ""}
                    </span>
                    <span>
                      {roleSelect(account.role, (role) => act(() => api.change(account.name, { role })))}{" "}
                      {account.totp ? <button type="button" disabled={busy} onClick={() => act(() => api.change(account.name, { reset_2fa: true }))}>{t.resetSecondFactor}</button> : null}{" "}
                      <button type="button" disabled={busy} onClick={() => { if (window.confirm(`${t.remove}: ${account.name}?`)) act(() => api.remove(account.name)); }}>{t.remove}</button>
                    </span>
                    <form autoComplete="off" onSubmit={(event) => { const value = take(event)("password"); act(() => api.change(account.name, { password: value })); }}>
                      {password("password", t.newPassword)} <button type="submit" disabled={busy}>{t.changePassword}</button>
                    </form>
                  </li>
                ))}
              </ul>
              {/* Keyed: the role offered is set when the form is made, and the first account is an administrator. */}
              <form key={accounts?.length === 0 ? "first" : "next"} autoComplete="off" onSubmit={(event) => { const field = take(event); act(() => api.add(field("name").trim(), field("password"), field("role") as Role)); }}>
                <h3>{t.newAccount}</h3>
                <label>{t.name} <input name="name" autoComplete="off" required pattern="[a-z0-9][a-z0-9._\-]{0,31}" /></label>{" "}
                {password("password", t.password)}{" "}
                {roleSelect(accounts !== null && accounts.length === 0 ? "admin" : "observer")}{" "}
                <button type="submit" disabled={busy}>{t.add}</button>
              </form>
              <h3>{t.backup}</h3>
              <form autoComplete="off" onSubmit={(event) => {
                const value = take(event)("passphrase");
                void run(async () => download(`nexuswave-backup-${new Date().toISOString().slice(0, 10)}.json`, await api.backup(value)));
              }}>
                {password("passphrase", t.passphrase)}{" "}
                <button type="submit" disabled={busy}>{t.download}</button>
              </form>
              <form autoComplete="off" onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                event.currentTarget.reset();
                const file = data.get("file");
                if (!(file instanceof File)) return;
                void run(async () => {
                  let content: unknown = null;
                  try {
                    content = JSON.parse(await file.text());
                  } catch {
                    throw new ApiError(400, "bad_backup");
                  }
                  await api.restore(String(data.get("passphrase") ?? ""), content, String(data.get("confirm") ?? "").trim());
                  setMessage("done");
                  setAccounts(null);
                  // The server signs everybody out after a restore.
                  if (session !== null) onSession(null);
                });
              }}>
                <label>{t.backupFile} <input type="file" name="file" accept=".json" required /></label>{" "}
                {password("passphrase", t.passphrase)}{" "}
                <label>{t.typeRestore} <input name="confirm" autoComplete="off" required /></label>{" "}
                <button type="submit" disabled={busy}>{t.restore}</button>
              </form>
            </>
          ) : null}
          {audits ? (
            <>
              <h3>{t.audit}</h3>
              <button type="button" disabled={busy} onClick={() => void run(async () => setAudit(await api.audit()))}>{t.refresh}</button>
              {audit !== null && !audit.persistent ? <p role="note">{t.notStored}</p> : null}
              {audit !== null ? (
                <div className="nx-table" tabIndex={0} role="region" aria-label={t.audit}>
                  <table>
                    <thead><tr><th>{t.when}</th><th>{t.who}</th><th>{t.action}</th><th>{t.answer}</th></tr></thead>
                    <tbody>
                      {audit.entries.map((entry, index) => (
                        <tr key={index}>
                          <td>{new Date(entry.at).toLocaleString(language)}</td>
                          <td>{entry.actor ?? "?"} {entry.address}</td>
                          <td>{entry.action}{entry.target === null ? "" : `: ${entry.target}`}</td>
                          <td>{entry.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </>
          ) : null}
        </>
      )}
    </DisclosurePanel>
  );
}
