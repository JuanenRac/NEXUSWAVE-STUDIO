// NEXUSWAVE-STUDIO - editor of the RDS settings of a station: a file, or an RDS node when a signed in person asks for it.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { useState, type ChangeEvent } from "react";
import type { Session } from "../api/accounts";
import type { NodeState } from "../api/client";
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

const FLAGS = ["tp", "ta", "music", "stereo", "artificial_head", "compressed", "dynamic_pty", "clock"] as const;
/** Half hours from -12:00 to +14:00. */
const OFFSETS = Array.from({ length: 53 }, (_, index) => index - 24);

export function Rds({ language, nodes, session }: { language: Language; nodes: NodeState[]; session: Session | null }) {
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
      setForm(read.form);
      setRefusedLine(null);
    } else {
      setRefusedLine(read.line);
    }
  };

  return (
    <DisclosurePanel id="rds" title={t.title} open={open} onToggle={() => setOpen(!open)} showText={t.show} hideText={t.hide}>
      {open ? (
        <div className="nx-rds">
          <PanelHelp topic="rds" language={language} />
          <p>{t.note}</p>
          <label>
            {t.open}
            <input type="file" accept=".rds,text/plain" onChange={(event) => void load(event)} />
          </label>
          {refusedLine !== null ? <p role="alert">{t.refused} {refusedLine}</p> : null}
          <div className="nx-rds-layout">
          <div className="nx-rds-form">
          <fieldset>
            <legend>{t.cardStation}</legend>
            {text("pi", 4)}
            <label>
              {t.ps_mode}
              <select value={fields.ps_mode} onChange={(event) => set("ps_mode", event.target.value)}>
                <option value="static">{t.static}</option>
                <option value="scroll">{t.scroll}</option>
              </select>
            </label>
            {fields.ps_mode === "scroll" ? (
              <>
                <p role="note">{t.scrollNote}</p>
                {text("scroll_text", 64)}
                {text("scroll_step", 1)}
                {text("scroll_repeat", 2)}
              </>
            ) : (
              text("ps", 8)
            )}
            {types(fields.pty, (value) => set("pty", value))}
            {text("ptyn", 8)}
            {fields.pty === "31" ? <p role="note">{t.alarmWarning}</p> : null}
          </fieldset>
          <fieldset>
            <legend>{t.cardText}</legend>
            {text("radiotext", 64)}
          </fieldset>
          <fieldset>
            <legend>{t.cardPlus}</legend>
            <p className="nx-rds-hint">{t.plusHint}</p>
            {text("rtplus_title", 64)}
            {text("rtplus_artist", 64)}
          </fieldset>
          <p className="nx-rds-hint">{t.optionalNote}</p>
          <fieldset>
            <legend>{t.cardCodes}</legend>
            {text("long_ps", 32, t.longPsHint)}
            {text("ecc", 2, t.eccHint)}
            {text("lic", 2, t.licHint)}
          </fieldset>
          <fieldset>
            <legend>{t.cardOptions}</legend>
            {FLAGS.map((key) => (
              <label key={key} className="nx-check">
                <input type="checkbox" checked={fields[key] === "1"} onChange={(event) => set(key, event.target.checked ? "1" : "0")} />
                {t[key]}
              </label>
            ))}
            {fields.clock === "1" ? (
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
          <fieldset>
            <legend>{t.cardFrequencies}</legend>
            {text("af")}
          </fieldset>
          <fieldset>
            <legend>{t.cardSequence}</legend>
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

          </div>
          <RdsPreview form={form} texts={t} typeName={PTY_NAMES[language][Number(fields.pty)] ?? ""} used={contentGroups(form)} missing={missingFromSequence(form)} />
          </div>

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
                    {problem.code === "format" ? `${t.format}: ${problem.key}` : t[problem.code as keyof RdsTexts]}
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
              <button type="button" disabled={problems.length > 0 || nodeId === "" || !confirmed} onClick={send}>{t.sendRds}</button>
            </fieldset>
          )}
          {sentText !== null && sentText === serialize(form) ? <p role="status">{t.sentRds}</p> : null}
          {problem === null ? null : <p role="alert">{orderFailure(problem, OPERATION_TEXTS[language])}</p>}
        </div>
      ) : null}
    </DisclosurePanel>
  );
}
