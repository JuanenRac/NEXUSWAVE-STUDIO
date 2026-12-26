// NEXUSWAVE-STUDIO - editor of the RDS settings of a station: a file, or an RDS node when a signed in person asks for it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useEffect, useState, type ChangeEvent } from "react";
import type { Session } from "../api/accounts";
import type { NodeState } from "../api/client";
import type { Alerts } from "../api/warnings";
import { alertFailure, alertText, alertTexts } from "../rds/alertText";
import { RdsAlertFields, RdsAlertSwitches, RdsWarningStart } from "./RdsAlerts";
import { sendRds } from "../api/commands";
import { PanelHelp } from "../help/PanelHelp";
import type { Language } from "../locales/index";
import {
  contentGroups, emptyForm, MAX_FILE_BYTES, MAX_NETWORKS, missingFromSequence, NETWORK_DEFAULTS, parse, psFrames, serialize, validate,
  type Form, type Key, type NetworkKey,
} from "../rds/config";
import { DisclosurePanel } from "../ui/components/Panel";
import { PTY_NAMES, RDS_TEXTS, type RdsTexts } from "../rds/text";
import { orderFailure } from "./operationFormat";
import { OPERATION_TEXTS } from "./operationText";
import { RdsPreview } from "./RdsPreview";
import { RdsLive } from "./RdsLive";
import { OpenInputsWarning, RdsInput } from "./RdsInputs";
import { RdsGroups } from "./RdsGroups";
import { RdsTimetable } from "./RdsTimetable";
import { inputText } from "../rds/inputText";
import { liveText } from "../rds/liveText";
import { atLeast, hiddenInUse, loadPresets, loadProfile, profileOf, RDS2_CARRIERS_KHZ, RDS_PROFILES, removePreset, savePreset, saveProfile, type RdsProfile } from "../rds/profile";
import { ALIGNMENTS, messageFrames, presentationOf, PRESENTATIONS, repeatOf, secondsOf, type Alignment, type Presentation } from "../rds/psModes";
import { LanguageCodeSelect } from "./LanguageCodeSelect";
import { CharMeter } from "../visual/CharMeter";
import { FmDial } from "../visual/FmDial";
import { Icon, type IconName } from "../visual/Icon";
import { Steps } from "../visual/Steps";

const UNSUPPORTED = ["levels"];
/** The texts whose room is counted in characters, which a meter shows. */
const COUNTED: readonly Key[] = ["ps", "ptyn", "radiotext", "scroll_text", "rtplus_title", "rtplus_artist"];
const FLAGS = ["tp", "ta", "music", "stereo", "artificial_head", "compressed", "dynamic_pty", "clock"] as const;
/** Half hours from -12:00 to +14:00. */
const OFFSETS = Array.from({ length: 53 }, (_, index) => index - 24);

export function Rds({ language, nodes, session, alerts, onAlerts }: {
  language: Language;
  nodes: NodeState[];
  session: Session | null;
  alerts: Alerts | null;
  onAlerts: () => void;
}) {
  const t: RdsTexts = RDS_TEXTS[language];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(emptyForm);
  const [refusedLine, setRefusedLine] = useState<number | null>(null);
  const problems = validate(form);
  const fields = form.fields;
  const token = session !== null && session.role !== "observer" ? session.token : null;
  // No node is chosen until the person does: the list also holds nodes that are not RDS nodes.
  const [chosen, setChosen] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [sentText, setSentText] = useState<string | null>(null);
  const [problem, setProblem] = useState<unknown>(null);
  const nodeId = nodes.some((node) => node.node_id === chosen) ? chosen : "";
  const p = liveText(language);
  // While a warning is on at the node, only its end changes what it sends from here.
  const warned = alerts?.active.some((warning) => warning.node_id === nodeId) === true;
  const x = inputText(language);
  const user = session?.name ?? "";
  const [profile, setProfile] = useState<RdsProfile>(() => loadProfile(user));
  const [presets, setPresets] = useState(() => loadPresets(user));
  const [presetName, setPresetName] = useState("");
  const [presentation, setPresentation] = useState<Presentation>("static");
  const [align, setAlign] = useState<Alignment>("left");
  const [seconds, setSeconds] = useState(3);
  // Each person has their own choice: it follows whoever signs in.
  useEffect(() => {
    setProfile(loadProfile(user));
    setPresets(loadPresets(user));
  }, [user]);
  const shows = (needed: RdsProfile) => atLeast(profile, needed);
  const hidden = hiddenInUse(form, profile);
  const chooseProfile = (next: RdsProfile) => {
    setProfile(next);
    saveProfile(user, next);
  };
  const take = (next: Form) => {
    setForm(next);
    setPresentation(presentationOf(next.fields.ps_mode, next.fields.scroll_text, next.frames));
  };
  /** The names that follow from the choice of presentation and the message. */
  const present = (mode: Presentation, message: string, each: number, side: Alignment) => {
    setPresentation(mode);
    setAlign(side);
    setSeconds(each);
    setForm((old) => {
      const fields = { ...old.fields, ps_mode: mode === "static" || mode === "scroll" ? mode : "frames", scroll_text: message };
      if (mode === "word" || mode === "page") return { ...old, fields, frames: messageFrames(mode, message, each, side) };
      const frames = mode === "dynamic" && old.frames.length === 0 ? [{ repeat: String(repeatOf(each)), text: old.fields.ps }] : old.frames;
      return { ...old, fields, frames };
    });
  };
  const change = (next: Partial<Form>) => setForm((old) => ({ ...old, ...next }));
  const setFrames = (frames: Form["frames"]) => setForm((old) => ({ ...old, frames }));
  // The preview goes through the names at about the pace a receiver would see them.
  const [step, setStep] = useState(0);
  const count = psFrames(form).length;
  const stay = Math.max(1, secondsOf(Number(form.fields.ps_mode === "frames" ? form.frames[step % Math.max(1, form.frames.length)]?.repeat : form.fields.scroll_repeat) || 2));
  useEffect(() => {
    if (!open || count < 2) return undefined;
    const timer = setTimeout(() => setStep((old) => old + 1), stay * 1000);
    return () => clearTimeout(timer);
  }, [open, count, stay, step]);

  const send = () => {
    if (token === null) return;
    const settings = serialize(form);
    setConfirmed(false);
    setSentText(null);
    setProblem(null);
    void sendRds(nodeId, settings, token).then(() => setSentText(settings), (failure: unknown) => setProblem(failure));
  };

  const set = (key: Key, value: string) => setForm((old) => ({ ...old, fields: { ...old.fields, [key]: value } }));
  const setNetwork = (index: number, key: NetworkKey, value: string) =>
    setForm((old) => ({ ...old, networks: old.networks.map((network, i) => (i === index ? { ...network, [key]: value } : network)) }));

  const capitals: readonly Key[] = ["pi", "ecc", "lic", "sequence"];
  const text = (key: Key, maxLength?: number, hint?: string) => (
    <div className="nx-rds-field">
      <label>
        {t[key as keyof RdsTexts]}
        <input
          value={fields[key]}
          maxLength={maxLength}
          spellCheck={false}
          aria-describedby={hint === undefined ? undefined : `rds-hint-${key}`}
          onChange={(event) => set(key, capitals.includes(key) ? event.target.value.toUpperCase() : event.target.value)}
        />
      </label>
      {maxLength === undefined || !COUNTED.includes(key) ? null : <CharMeter used={[...fields[key]].length} max={maxLength} />}
      {hint === undefined ? null : <small id={`rds-hint-${key}`}>{hint}</small>}
    </div>
  );
  const types = (value: string, onChange: (value: string) => void) => (
    <label>
      {t.pty}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {PTY_NAMES[language].map((name, number) => (
          <option key={number} value={String(number)}>{number} {name}</option>
        ))}
      </select>
    </label>
  );

  const save = () => {
    const address = URL.createObjectURL(new Blob([serialize(form)], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = address;
    link.download = `station-${fields.pi}.rds`;
    link.click();
    URL.revokeObjectURL(address);
  };
  const load = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    if (file === undefined) return;
    const read = file.size > MAX_FILE_BYTES ? ({ ok: false, line: 0 } as const) : parse(await file.text());
    input.value = "";
    if (read.ok) {
      take(read.form);
      setRefusedLine(null);
    } else {
      setRefusedLine(read.line);
    }
  };

  const legend = (icon: IconName, name: string) => <legend><Icon name={icon} size={18} />{name}</legend>;
  const sent = sentText !== null && sentText === serialize(form);
  const frequencies = fields.af.split(",").map((part) => part.trim()).filter((part) => part !== "");
  return (
    <DisclosurePanel id="rds" title={t.title} open={open} onToggle={() => setOpen(!open)} showText={t.show} hideText={t.hide}>
      {open ? (
        <div className="nx-rds">
          <PanelHelp topic="rds" language={language} />
          <p>{t.note}</p>
          <Steps steps={[
            { icon: "list", label: t.open, state: "done" },
            { icon: "ok", label: t.cardStation, state: problems.length === 0 ? "done" : "error" },
            { icon: "disk", label: t.save, state: problems.length === 0 ? "now" : "todo" },
            { icon: "send", label: t.sendRds, state: sent ? "done" : "todo" },
          ]} />
          <label>
            {t.open}
            <input type="file" accept=".rds,text/plain" onChange={(event) => void load(event)} />
          </label>
          {refusedLine !== null ? <p role="alert">{t.refused} {refusedLine}</p> : null}
          <fieldset className="nx-rds-profile">
            {legend("profile", p("profile"))}
            {RDS_PROFILES.map((name) => (
              <label key={name} className="nx-check">
                <input type="radio" name="rds-profile" checked={profile === name} onChange={() => chooseProfile(name)} />
                {name === "rds2" ? "RDS2" : p(name)}
              </label>
            ))}
            <p className="nx-rds-hint">{p("profileHint")}</p>
            {hidden > 0 ? <p role="note">{hidden} {p("kept")}</p> : null}
          </fieldset>
          <fieldset>
            {legend("disk", p("presets"))}
            <p className="nx-rds-hint">{p("presetsHint")}</p>
            <label>
              {p("name")}
              <input value={presetName} maxLength={32} onChange={(event) => setPresetName(event.target.value)} />
            </label>
            <button type="button" disabled={presetName.trim() === ""} onClick={() => setPresets(savePreset(user, { name: presetName.trim(), settings: serialize(form) }))}>
              {p("savePreset")}
            </button>
            <ul>
              {presets.map((preset) => (
                <li key={preset.name}>
                  {preset.name}{" "}
                  <button type="button" aria-label={`${p("load")}: ${preset.name}`} onClick={() => { const read = parse(preset.settings); if (read.ok) { take(read.form); setPresetName(preset.name); } }}>{p("load")}</button>
                  <button type="button" aria-label={`${p("remove")}: ${preset.name}`} onClick={() => setPresets(removePreset(user, preset.name))}>{p("remove")}</button>
                </li>
              ))}
            </ul>
          </fieldset>
          <div className="nx-rds-layout">
          <div className="nx-rds-form">
          <fieldset>
            {legend("tx", t.cardStation)}
            {text("pi", 4)}
            {shows("intermediate") ? (
              <label>
                {p("presentation")}
                <select value={presentation} onChange={(event) => present(event.target.value as Presentation, fields.scroll_text, seconds, align)}>
                  {PRESENTATIONS.map((mode) => (
                    <option key={mode} value={mode}>{mode === "static" ? t.static : mode === "scroll" ? t.scroll : p(mode)}</option>
                  ))}
                </select>
              </label>
            ) : null}
            {presentation !== "static" ? <p role="note">{p("iec")}</p> : null}
            {presentation === "static" ? text("ps", 8) : null}
            {presentation === "scroll" ? (
              <>
                <p role="note">{t.scrollNote}</p>
                {text("scroll_text", 64)}
                {text("scroll_step", 1)}
                {text("scroll_repeat", 2)}
              </>
            ) : null}
            {presentation === "word" || presentation === "page" ? (
              <>
                <p role="note">{p("newEngine")}</p>
                <label>
                  {p("message")}
                  <input value={fields.scroll_text} maxLength={64} spellCheck={false} onChange={(event) => present(presentation, event.target.value, seconds, align)} />
                </label>
                <label>
                  {p("seconds")}
                  <input type="number" min={2} max={60} value={seconds} onChange={(event) => present(presentation, fields.scroll_text, Number(event.target.value), align)} />
                </label>
                <label>
                  {p("align")}
                  <select value={align} onChange={(event) => present(presentation, fields.scroll_text, seconds, event.target.value as Alignment)}>
                    {ALIGNMENTS.map((side) => <option key={side} value={side}>{p(side)}</option>)}
                  </select>
                </label>
              </>
            ) : null}
            {presentation === "dynamic" ? (
              <>
                <p role="note">{p("newEngine")}</p>
                <ol className="nx-rds-names">
                  {form.frames.map((frame, index) => (
                    <li key={index}>
                      <input aria-label={`PS ${index + 1}`} value={frame.text} maxLength={8} spellCheck={false}
                        onChange={(event) => setFrames(form.frames.map((other, at) => (at === index ? { ...other, text: event.target.value } : other)))} />
                      <input aria-label={`${p("seconds")} ${index + 1}`} type="number" min={2} max={60} value={secondsOf(Number(frame.repeat))}
                        onChange={(event) => setFrames(form.frames.map((other, at) => (at === index ? { ...other, repeat: String(repeatOf(Number(event.target.value))) } : other)))} />
                      <button type="button" aria-label={`${p("remove")}: PS ${index + 1}`} onClick={() => setFrames(form.frames.filter((_, at) => at !== index))}>{p("remove")}</button>
                    </li>
                  ))}
                </ol>
                <button type="button" disabled={form.frames.length >= 40} onClick={() => setFrames([...form.frames, { repeat: String(repeatOf(3)), text: "" }])}>{p("add")}</button>
              </>
            ) : null}
            {types(fields.pty, (value) => set("pty", value))}
            {shows("advanced") ? text("ptyn", 8) : null}
            {fields.pty === "31" ? <p role="note">{t.alarmWarning}</p> : null}
          </fieldset>
          <fieldset>
            {legend("rds", t.cardText)}
            {text("radiotext", 64)}
            {shows("advanced") ? (
              <label className="nx-check">
                <input type="checkbox" checked={fields.rt_ab === "keep"} onChange={(event) => set("rt_ab", event.target.checked ? "keep" : "")} />
                {p("abKeep")}
              </label>
            ) : null}
          </fieldset>
          {shows("advanced") ? (
          <>
          <fieldset>
            {legend("list", t.cardPlus)}
            <p className="nx-rds-hint">{t.plusHint}</p>
            {text("rtplus_title", 64)}
            {text("rtplus_artist", 64)}
          </fieldset>
          <p className="nx-rds-hint">{t.optionalNote}</p>
          <fieldset>
            {legend("version", t.cardCodes)}
            {text("long_ps", 32, t.longPsHint)}
            {text("ecc", 2, t.eccHint)}
            <LanguageCodeSelect label={t.lic} value={fields.lic} screen={language} hint={t.licHint} onChange={(value) => set("lic", value)} />
          </fieldset>
          </>
          ) : null}
          <fieldset>
            {legend("clock", t.cardOptions)}
            {FLAGS.filter((key) => shows(profileOf(key))).map((key) => (
              <label key={key} className="nx-check">
                <input type="checkbox" checked={fields[key] === "1"} onChange={(event) => set(key, event.target.checked ? "1" : "0")} />
                {t[key]}
              </label>
            ))}
            {shows("intermediate") && fields.clock === "1" ? (
              <label>
                {t.clock_offset}
                <select value={fields.clock_offset} onChange={(event) => set("clock_offset", event.target.value)}>
                  {OFFSETS.map((half) => (
                    <option key={half} value={String(half)}>{half > 0 ? "+" : ""}{half / 2}</option>
                  ))}
                </select>
              </label>
            ) : null}
          </fieldset>
          {shows("intermediate") ? (
          <fieldset>
            {legend("wave", t.cardFrequencies)}
            {text("af")}
            <FmDial label={t.cardFrequencies} marks={frequencies.map(Number).filter((mhz) => mhz >= 87.6 && mhz <= 107.9)}
              onAdd={(mhz) => { if (frequencies.length < 25 && !frequencies.some((part) => Number(part) === mhz)) set("af", [...frequencies, String(mhz)].join(",")); }}
              onRemove={(mhz) => set("af", frequencies.filter((part) => Number(part) !== mhz).join(","))} />
          </fieldset>
          ) : null}
          {shows("advanced") ? (
          <>
          <fieldset>
            {legend("update", t.cardSequence)}
            {text("sequence", undefined, t.sequenceHint)}
          </fieldset>

          <h3>{t.networks}</h3>
          {form.networks.map((network, index) => (
            <fieldset key={index}>
              <legend>{t.network} {index + 1}</legend>
              {(["pi", "ps", "af", "map"] as const).map((key) => (
                <label key={key}>
                  {key === "map" ? t.map : t[key]}
                  <input
                    value={network[key]}
                    maxLength={key === "pi" ? 4 : key === "ps" ? 8 : undefined}
                    spellCheck={false}
                    onChange={(event) => setNetwork(index, key, key === "pi" ? event.target.value.toUpperCase() : event.target.value)}
                  />
                </label>
              ))}
              {types(network.pty, (value) => setNetwork(index, "pty", value))}
              {(["tp", "ta"] as const).map((key) => (
                <label key={key} className="nx-check">
                  <input type="checkbox" checked={network[key] === "1"} onChange={(event) => setNetwork(index, key, event.target.checked ? "1" : "0")} />
                  {t[key]}
                </label>
              ))}
              <button type="button" onClick={() => setForm((old) => ({ ...old, networks: old.networks.filter((_, i) => i !== index) }))}>
                {t.remove}
              </button>
            </fieldset>
          ))}
          <button
            type="button"
            disabled={form.networks.length >= MAX_NETWORKS}
            onClick={() => setForm((old) => ({ ...old, networks: [...old.networks, { ...NETWORK_DEFAULTS }] }))}
          >
            {t.addNetwork}
          </button>
          </>
          ) : null}
          {shows("advanced") ? (
            <>
              <RdsTimetable language={language} form={form} set={set} change={change} />
              <RdsInput input="now_playing" language={language} form={form} set={set} />
            </>
          ) : null}
          {shows("complete") ? (
            <>
              <RdsInput input="uecp" language={language} form={form} set={set} />
              <RdsGroups language={language} form={form} change={change} />
              <RdsAlertFields language={language} form={form} set={set} change={change} />
              <RdsAlertSwitches language={language} alerts={alerts} session={session} onChange={onAlerts} />
            </>
          ) : null}
          {shows("rds2") ? (
            <fieldset disabled className="nx-rds-rds2">
              <legend>{p("rds2Title")}</legend>
              <p className="nx-rds-hint">{p("rds2Off")}</p>
              {RDS2_CARRIERS_KHZ.map((khz) => (
                <label key={khz} className="nx-check">
                  <input type="checkbox" checked={false} readOnly />
                  {khz} kHz
                </label>
              ))}
            </fieldset>
          ) : null}
          {shows("complete") ? (
            <fieldset disabled>
              <legend>{p("unsupported")}</legend>
              {UNSUPPORTED.map((key) => (
                <label key={key} className="nx-check">
                  <input type="checkbox" checked={false} readOnly />
                  {p(key)}
                </label>
              ))}
            </fieldset>
          ) : null}

          </div>
          <RdsPreview form={form} frame={step} texts={t} typeName={PTY_NAMES[language][Number(fields.pty)] ?? ""} used={contentGroups(form)} missing={missingFromSequence(form)} />
          </div>

          <OpenInputsWarning language={language} form={form} />

          {problems.length === 0 ? (
            <>
              <p role="status">{t.valid}</p>
              <p>{t.frames}</p>
              <ol className="nx-frames">
                {psFrames(form).map((frame, index) => (
                  <li key={index}><code>{frame}</code></li>
                ))}
              </ol>
            </>
          ) : (
            <div role="alert">
              <p>{t.problems}</p>
              <ul>
                {problems.map((problem) => (
                  <li key={`${problem.code} ${problem.key ?? ""}`}>
                    {problem.code === "format" ? `${t.format}: ${problem.key}` : problem.code in alertTexts(language) ? alertTexts(language)[problem.code] : problem.code === "ps_frame_invalid" ? p(problem.code) : problem.code in t ? t[problem.code as keyof RdsTexts] : x(problem.code)}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <button type="button" disabled={problems.length > 0} onClick={save}>{t.save}</button>
          {token === null ? <p>{t.signIn}</p> : nodes.length === 0 ? <p>{t.noNodes}</p> : (
            <fieldset>
              <label>
                {t.node}
                <select value={nodeId} onChange={(event) => { setChosen(event.target.value); setConfirmed(false); setSentText(null); }}>
                  <option value="">{t.chooseNode}</option>
                  {nodes.map((node) => <option key={node.node_id} value={node.node_id}>{node.node_id}</option>)}
                </select>
              </label>
              <label className="nx-check">
                <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
                {t.confirmSend}
              </label>
              <button type="button" disabled={problems.length > 0 || nodeId === "" || !confirmed || warned} onClick={send}>{t.sendRds}</button>
              {warned ? <p role="note">{alertText(language)("blocked")}</p> : null}
            </fieldset>
          )}
          {session !== null && alerts?.ews === true && fields.ews === "1" && nodeId !== "" ? (
            <RdsWarningStart key={nodeId} language={language} session={session} nodeId={nodeId} settings={serialize(form)} ready={problems.length === 0} operatorStart={alerts.operator_start === true} onChange={onAlerts} />
          ) : null}
          {sentText !== null && sentText === serialize(form) ? <p role="status">{t.sentRds}</p> : null}
          {problem === null ? null : <p role="alert">{alertFailure(problem, language) ?? orderFailure(problem, OPERATION_TEXTS[language])}</p>}
          {!shows("advanced") ? null : session !== null && (session.role === "admin" || session.role === "technician") ? (
            <RdsLive language={language} nodes={nodes} token={session.token} settings={serialize(form)} />
          ) : (
            <p className="nx-rds-hint">{p("signInLive")}</p>
          )}
        </div>
      ) : null}
    </DisclosurePanel>
  );
}
