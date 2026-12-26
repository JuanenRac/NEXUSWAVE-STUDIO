// NEXUSWAVE-STUDIO - shown over every area while an emergency alarm or test is on.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState } from "react";
import type { Session } from "../api/accounts";
import { endWarning, type Alerts } from "../api/warnings";
import type { Language } from "../locales/index";
import { alertText } from "./alertText";
import { useSimulatedSource } from "../simulated";

export function WarningBanner({ alerts, session, language, onChange }: { alerts: Alerts | null; session: Session | null; language: Language; onChange: () => void }) {
  const t = alertText(language);
  const [failed, setFailed] = useState(false);
  useSimulatedSource(alerts?.active.some((warning) => warning.simulated) === true);
  if (alerts === null || alerts.active.length === 0) return null;
  const token = session !== null && session.role !== "observer" ? session.token : null;
  const end = (nodeId: string) => {
    if (token === null || !window.confirm(`${t("endAsk")} ${nodeId}`)) return;
    setFailed(false);
    void endWarning(nodeId, token).then(onChange, () => setFailed(true));
  };
  const moment = (ms: number): string => new Date(ms).toLocaleTimeString(language);
  return (
    <div className="nx-warning" role="alert" data-testid="rds-warning">
      {alerts.active.map((warning) => (
        <p key={warning.sequence}>
          <strong>{t(warning.state === "alarm" ? "alarmOn" : "testOn")} {warning.node_id}</strong>
          {` — ${t("since")} ${moment(warning.start_ms)}, ${t("by")} ${warning.by}, `}
          {warning.max_s === 0 ? t("noLimit") : `${t("endsAt")} ${moment(warning.start_ms + warning.max_s * 1000)}`}
          {warning.answered ? "" : ` (${t("noAnswer")})`}
          {token === null ? null : <button type="button" onClick={() => end(warning.node_id)}>{t("end")}</button>}
        </p>
      ))}
      {failed ? <p>{t("notSaved")}</p> : null}
    </div>
  );
}
