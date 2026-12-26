// NEXUSWAVE-STUDIO - the choice of the language of the alarm messages on screens and apps that choose none.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";
import { fetchAlarmSettings, saveAlarmLanguage, type AlarmSettings } from "../api/alarmSettings";
import { LANGUAGES, type Language } from "../locales/index";
import { ALARM_LANGUAGE_TEXTS } from "./alarmLanguageText";

export function AlarmLanguage({ token, editor, language }: { token: string | null; editor: boolean; language: Language }) {
  const t = ALARM_LANGUAGE_TEXTS[language];
  const [settings, setSettings] = useState<AlarmSettings | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    // A server from before this setting has no such route: the choice is then not offered.
    void fetchAlarmSettings(token).then(
      (found) => current && setSettings(found),
      () => current && setSettings(null),
    );
    return () => {
      current = false;
    };
  }, [token]);

  if (settings === null) return null;
  const choose = (value: string) => {
    if (token === null) return;
    setFailed(false);
    void saveAlarmLanguage(value === "" ? null : (value as Language), token).then(setSettings, () => setFailed(true));
  };
  return (
    <p>
      <label>
        {t.label}{" "}
        <select name="message_language" value={settings.message_language ?? ""} disabled={!editor} onChange={(event) => choose(event.target.value)}>
          <option value="">{t.asSent}</option>
          {(Object.keys(LANGUAGES) as Language[]).map((code) => <option key={code} value={code} lang={code}>{new Intl.DisplayNames([code], { type: "language" }).of(code)}</option>)}
        </select>
      </label>
      {failed ? <span role="alert"> {t.failed}</span> : null}
    </p>
  );
}
