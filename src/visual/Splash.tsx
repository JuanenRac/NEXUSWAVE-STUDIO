// NEXUSWAVE-STUDIO - the animated logo shown while the console opens. It never takes a press: any press or key removes it at once.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState } from "react";

export const SPLASH_MS = 2600;
const FADE_MS = 500;

export function Splash() {
  const [stage, setStage] = useState<"shown" | "leaving" | "gone">("shown");
  useEffect(() => {
    const leave = () => setStage((old) => (old === "shown" ? "leaving" : old));
    const timer = setTimeout(leave, SPLASH_MS);
    window.addEventListener("pointerdown", leave);
    window.addEventListener("keydown", leave);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("keydown", leave);
    };
  }, []);
  useEffect(() => {
    if (stage !== "leaving") return undefined;
    const timer = setTimeout(() => setStage("gone"), FADE_MS);
    return () => clearTimeout(timer);
  }, [stage]);
  if (stage === "gone") return null;
  return (
    <div className="nx-splash" data-testid="splash" data-leaving={stage === "leaving" ? "" : undefined} aria-hidden="true">
      <img src="/brand/splash.svg" alt="" />
      <span className="nx-splash-load" />
    </div>
  );
}
