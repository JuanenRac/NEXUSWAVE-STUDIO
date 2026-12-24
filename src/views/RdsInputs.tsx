// NEXUSWAVE-STUDIO - the live inputs of the RDS of a node ("now playing" and UECP), with the warning that they have no password.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Form, Key } from "../rds/config";
import { inputText } from "../rds/inputText";
import type { Language } from "../locales/index";

type Props = { language: Language; form: Form; set: (key: Key, value: string) => void };
type Input = "uecp" | "now_playing";

/** Shown with every profile: what a lower one hides is still sent. */
export function OpenInputsWarning({ language, form }: { language: Language; form: Form }) {
  const t = inputText(language);
  const open = (["now_playing", "uecp"] as const).filter((input) => form.fields[input] === "1");
  if (open.length === 0) return null;
  return (
    <div className="nx-rds-open" role="alert">
      <p>{t("openOn")}</p>
      <ul>
        {open.map((input) => (
          <li key={input}>
            {t(input === "uecp" ? "uecp" : "nowPlaying")}: {t("port")} {form.fields[`${input}_port`]},{" "}
            {form.fields[`${input}_allow`] === "" ? t("anyAddress") : form.fields[`${input}_allow`]}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RdsInput({ input, language, form, set }: Props & { input: Input }) {
  const t = inputText(language);
  const f = form.fields;
  const check = (key: Key, label: string) => (
    <label className="nx-check">
      <input type="checkbox" checked={f[key] === "1"} onChange={(event) => set(key, event.target.checked ? "1" : "0")} />
      {t(label)}
    </label>
  );
  const field = (key: Key, label: string, maxLength: number) => (
    <label>
      {t(label)}
      <input value={f[key]} maxLength={maxLength} spellCheck={false} onChange={(event) => set(key, event.target.value)} />
    </label>
  );
  const title = t(input === "uecp" ? "uecp" : "nowPlaying");
  return (
    <fieldset>
      <legend>{title}</legend>
      <p className="nx-rds-hint">{t(input === "uecp" ? "uecpHint" : "nowPlayingHint")}</p>
      <p role="note"><strong>{t("noPassword")}</strong></p>
      {check(input, "inputOn")}
      {field(`${input}_port`, "port", 5)}
      {field(`${input}_allow`, "allow", 15)}
      {input === "uecp" ? (
        <>
          {check("uecp_pi", "uecpPi")}
          {field("uecp_site", "site", 4)}
          {field("uecp_encoder", "encoder", 2)}
          {field("uecp_psn", "psn", 3)}
        </>
      ) : (
        <>
          {field("now_playing_format", "format", 32)}
          {check("now_playing_rtplus", "rtplus")}
          {field("now_playing_hold", "hold", 5)}
        </>
      )}
    </fieldset>
  );
}
