// NEXUSWAVE-STUDIO - the parts of the frame: the sign-in brand, the head of the status area and the bar at the foot.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type ReactNode } from "react";
import type { Language } from "../locales/index";
import { Ring } from "../visual/parts";
import { SHELL_TEXTS } from "./shellText";

export function SignInBrand({ language }: { language: Language }) {
  return (
    <div className="nx-signin-brand">
      <span className="nx-orbit" aria-hidden="true"><img src="/icon.svg" alt="" width="66" height="66" /></span>
      <p className="nx-eyebrow">{SHELL_TEXTS[language].tagline}</p>
      <p className="nx-signin-name">NEXUS<span>WAVE</span> Studio</p>
    </div>
  );
}

export function Hero({ language, label, value, tone, share }: { language: Language; label: string; value: string; tone: "ok" | "warn"; share: number | null }) {
  const t = SHELL_TEXTS[language];
  return (
    <section className="nx-hero">
      <img src="/icon.svg" alt="" width="48" height="48" />
      <div>
        <p className="nx-hero-title">{t.heroTitle}</p>
        <p className="nx-hero-text">{t.heroText}</p>
      </div>
      <div className="nx-hero-state" data-tone={tone}>
        <Ring share={share} value={value} label={label} tone={tone} size={104} />
      </div>
    </section>
  );
}

export function StatusBar({ language, linked, simulated, children }: { language: Language; linked: boolean; simulated: boolean; children?: ReactNode }) {
  const t = SHELL_TEXTS[language];
  const [version, setVersion] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  // Asked once the server answers the reads; one that refuses it leaves the version out.
  useEffect(() => {
    let gone = false;
    if (linked && version === null) {
      fetch("/api/v1/info", { cache: "no-store" })
        .then((answer) => (answer.ok ? answer.json() : null))
        .then((info: { version?: unknown } | null) => {
          if (!gone && typeof info?.version === "string") setVersion(info.version);
        })
        .catch(() => undefined);
    }
    return () => {
      gone = true;
    };
  }, [linked]);
  return (
    <footer className="nx-statusbar">
      <span className="nx-statusbar-host">{window.location.host}</span>
      <span className="nx-statusbar-link" data-linked={linked}>{linked ? t.linked : t.unlinked}</span>
      {version === null ? null : <span>{t.version} <strong>{version}</strong></span>}
      {simulated ? <span className="nx-statusbar-sim">{t.simulation}</span> : null}
      <span className="nx-statusbar-space" />
      {children}
      <time>{now.toLocaleTimeString(language)}</time>
    </footer>
  );
}
