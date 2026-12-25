// NEXUSWAVE-STUDIO - the field for the read token of the server.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { FormEvent } from "react";
import { cleanToken } from "../api/client";
import type { Texts } from "../locales/index";
import { SecretInput } from "./SecretInput";

export function ReadToken({ inUse, onChange, texts }: { inUse: boolean; onChange: (token: string | null) => void; texts: Texts }) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const token = cleanToken(String(new FormData(form).get("token") ?? ""));
    // The field is emptied at once: the value stays only in the memory of the page.
    form.reset();
    if (token !== null) onChange(token);
  };
  return (
    <form className="nx-panel" onSubmit={submit} autoComplete="off">
      <label>
        {texts.readToken} <SecretInput name="token" autoComplete="off" spellCheck={false} required />
      </label>{" "}
      <button type="submit">{texts.useToken}</button>{" "}
      {inUse ? <button type="button" onClick={() => onChange(null)}>{texts.forgetToken}</button> : null}
      <p>{inUse ? texts.tokenInUse : texts.tokenNote}</p>
    </form>
  );
}
