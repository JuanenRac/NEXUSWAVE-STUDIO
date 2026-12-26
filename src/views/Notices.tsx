// NEXUSWAVE-STUDIO - the e-mail and Telegram channels of the scheduled reports. Secrets are written and never shown.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type FormEvent } from "react";
import type { Session } from "../api/accounts";
import { ApiError } from "../api/client";
import { entries, fetchNotices, saveNotices, SECURITY, testNotice, type Channel, type Notices as Data } from "../api/notices";
import { PanelHelp } from "../help/PanelHelp";
import { Locked } from "../visual/Locked";
import type { Language } from "../locales/index";
import { Panel } from "../ui/components/Panel";
import { NOTICE_TEXTS, type NoticeTexts } from "./noticeText";
import { SecretInput } from "./SecretInput";
import { Icon } from "../visual/Icon";

type Message = keyof NoticeTexts;

export function Notices({ active, session, language }: { active: boolean; session: Session | null; language: Language }) {
  const t = NOTICE_TEXTS[language];
  const token = session?.role === "admin" ? session.token : null;
  const [data, setData] = useState<Data | null>(null);
  const [problem, setProblem] = useState<"noService" | "failed" | null>(null);
  const [messages, setMessages] = useState<Partial<Record<Channel, Message>>>({});

  useEffect(() => {
    setMessages({});
    if (!active || token === null) return;
    let current = true;
    void fetchNotices(token).then(
      (found) => {
        if (!current) return;
        setData(found);
        setProblem(null);
      },
      (failure: unknown) => {
        if (!current) return;
        setData(null);
        setProblem(failure instanceof ApiError && failure.status === 404 ? "noService" : "failed");
      },
    );
    return () => {
      current = false;
    };
  }, [active, token]);

  const say = (channel: Channel, message: Message) => setMessages((now) => ({ ...now, [channel]: message }));

  const save = (channel: Channel, secret: "password" | "token") => (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (token === null) return;
    const form = event.currentTarget;
    const field = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
    const change: Record<string, unknown> = { enabled: (form.elements.namedItem("enabled") as HTMLInputElement).checked };
    if (channel === "email") {
      Object.assign(change, { host: field("host").trim(), port: Number(field("port")), security: field("security"), user: field("user").trim(), from: field("from").trim(), to: entries(field("to")) });
    } else {
      change.chats = entries(field("chats"));
    }
    // An empty field keeps what the server has.
    if (field(secret) !== "") change[secret] = field(secret);
    void saveNotices({ [channel]: change }, token).then(
      (found) => {
        setData(found);
        (form.elements.namedItem(secret) as HTMLInputElement).value = "";
        say(channel, "saved");
      },
      (failure: unknown) => say(channel, failure instanceof ApiError && failure.status === 400 ? "rejected" : "failed"),
    );
  };

  const test = (channel: Channel) => () => {
    if (token === null) return;
    void testNotice(channel, token).then((result) => say(channel, result), () => say(channel, "failed"));
  };

  const foot = (channel: Channel) => (
    <>
      <button type="submit">{t.save}</button>{" "}
      <button type="button" onClick={test(channel)}>{t.test}</button>
      {messages[channel] === undefined ? null : <p role="status">{t[messages[channel]]}</p>}
    </>
  );

  return (
    <Panel id="notices" title={t.title}>
      <PanelHelp topic="notices" language={language} />
      {token === null ? <Locked>{t.signIn}</Locked> : problem !== null ? <p role="alert">{t[problem]}</p> : data === null ? <p className="nx-empty">{"\u2026"}</p> : (
        <>
          {data.kept ? null : <p role="note">{t.memoryOnly}</p>}
          <div className="nx-channels">
          <form onSubmit={save("email", "password")}>
            <fieldset>
              <legend><Icon name="mail" />{t.email}</legend>
              <p><label><input type="checkbox" name="enabled" defaultChecked={data.email.enabled} /> {t.on}</label></p>
              <p><label>{t.host} <input name="host" defaultValue={data.email.host} maxLength={253} autoComplete="off" /></label></p>
              <p><label>{t.port} <input type="number" name="port" min={1} max={65535} required defaultValue={data.email.port} /></label></p>
              <p>
                <label>
                  {t.security}{" "}
                  <select name="security" defaultValue={data.email.security}>
                    {SECURITY.map((value) => <option key={value} value={value}>{value === "none" ? t.none : value.toUpperCase()}</option>)}
                  </select>
                </label>
              </p>
              <p><label>{t.user} <input name="user" defaultValue={data.email.user} maxLength={128} autoComplete="off" /></label></p>
              <p><label>{t.password} <SecretInput name="password" maxLength={128} autoComplete="new-password" /></label> <small>{data.email.password_set ? t.kept : t.notSet}</small></p>
              <p><label>{t.from} <input type="email" name="from" defaultValue={data.email.from} /></label></p>
              <p><label>{t.to} <input name="to" defaultValue={data.email.to.join(", ")} /></label></p>
              {foot("email")}
            </fieldset>
          </form>
          <form onSubmit={save("telegram", "token")}>
            <fieldset>
              <legend><Icon name="send" />{t.telegram}</legend>
              <p><label><input type="checkbox" name="enabled" defaultChecked={data.telegram.enabled} /> {t.on}</label></p>
              <p><label>{t.token} <SecretInput name="token" maxLength={128} autoComplete="off" /></label> <small>{data.telegram.token_set ? t.kept : t.notSet}</small></p>
              <p><label>{t.chats} <input name="chats" defaultValue={data.telegram.chats.join(", ")} /></label></p>
              {foot("telegram")}
            </fieldset>
          </form>
          </div>
        </>
      )}
    </Panel>
  );
}
