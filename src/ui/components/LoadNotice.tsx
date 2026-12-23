// NEXUSWAVE-UI - what is shown while data is on its way or when it could not be read.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

/** Loading is announced politely; a failure is announced at once. */
export function LoadNotice({ state, text }: { state: string; text: string }) {
  return <p role={state === "loading" ? "status" : "alert"} data-state={state}>{text}</p>;
}
