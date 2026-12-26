// NEXUSWAVE-STUDIO - a drawing of what the typed RDS settings say. It is not a reading of a receiver.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { psFrames, radiotextParts, type Form } from "../rds/config";
import type { RdsTexts } from "../rds/text";
import { Donut } from "../visual/Donut";
import { paletteOf } from "../visual/model";

const DASH = "\u2014";

export function RdsPreview({ form, frame = 0, texts: t, typeName, used, missing }: { form: Form; frame?: number; texts: RdsTexts; typeName: string; used: string[]; missing: string[] }) {
  const f = form.fields;
  const parts = radiotextParts(form);
  const marks = [f.tp === "1" ? "TP" : "", f.ta === "1" ? "TA" : "", f.stereo === "1" ? "STEREO" : "MONO", f.clock === "1" ? "CT" : "", f.af !== "" ? "AF" : "", form.networks.length > 0 ? "EON" : ""];
  const groups = f.sequence === "" ? ["0A", ...used] : f.sequence.split(",");
  return (
    <aside className="nx-rds-preview" aria-label={t.preview}>
      <h3>{t.preview}</h3>
      <p className="nx-rds-hint">{t.previewNote}</p>
      <div className="nx-receiver">
        <p className="nx-receiver-top">
          <span>PI {f.pi === "" ? DASH : f.pi}</span>
          {f.ecc === "" ? null : <span>ECC {f.ecc}</span>}
          {f.lic === "" ? null : <span>LIC {f.lic}</span>}
        </p>
        <p className="nx-receiver-name"><span className="nx-visually-hidden">{t.previewName}: </span><code data-testid="rds-preview-name">{psFrames(form)[frame % psFrames(form).length]}</code></p>
        <p className="nx-receiver-marks">{marks.filter((mark) => mark !== "").map((mark) => <span key={mark}>{mark}</span>)}</p>
        <dl>
          <div><dt>{t.previewLongName}</dt><dd>{f.long_ps === "" ? DASH : f.long_ps}</dd></div>
          <div><dt>{t.previewType}</dt><dd>{typeName}{f.ptyn === "" ? "" : ` \u00b7 ${f.ptyn}`}</dd></div>
          <div>
            <dt>{t.previewRadiotext}</dt>
            <dd data-testid="rds-preview-text">
              {parts.length === 0 ? DASH : parts.map((part, index) => part.tag === null ? <span key={index}>{part.text}</span> : <mark key={index} data-tag={part.tag}>{part.text}</mark>)}
            </dd>
          </div>
          {f.rtplus_title === "" ? null : <div><dt data-tag="title">{t.previewTitle}</dt><dd>{f.rtplus_title}</dd></div>}
          {f.rtplus_artist === "" ? null : <div><dt data-tag="artist">{t.previewArtist}</dt><dd>{f.rtplus_artist}</dd></div>}
        </dl>
      </div>
      <p className="nx-rds-hint">{f.sequence === "" ? `${t.previewGroups}. ${t.previewAuto}.` : t.previewGroups}</p>
      <ol className="nx-rds-groups">
        {groups.map((group, index) => <li key={index}>{group}</li>)}
      </ol>
      {f.sequence === "" ? null : (
        <Donut label={t.previewGroups} parts={[...new Set(groups)].map((group) => ({ key: group, label: group, colour: paletteOf(group), value: groups.filter((other) => other === group).length }))} />
      )}
      {missing.length === 0 ? null : <p className="nx-rds-missing" role="status">{t.notInSequence} {missing.join(", ")}</p>}
    </aside>
  );
}
