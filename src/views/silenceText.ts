// NEXUSWAVE-STUDIO - texts of the silence log, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

// en, es, de, fr, it, ja, zh, pt-PT
type Row = readonly [string, string, string, string, string, string, string, string];
const ORDER: readonly Language[] = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];

const T = {
  title: ["Silence log", "Registro de silencios", "Stille-Protokoll", "Journal des silences", "Registro dei silenzi", "無音ログ", "静音记录", "Registo de silêncios"],
  record: ["Record the silences the nodes report", "Registrar los silencios que informan los nodos", "Von den Knoten gemeldete Stille aufzeichnen", "Enregistrer les silences signalés par les nœuds", "Registra i silenzi segnalati dai nodi", "ノードが報告する無音を記録する", "记录节点上报的静音", "Registar os silêncios comunicados pelos nós"],
  isOff: ["Recording is off: no new silence is written down.", "El registro está apagado: no se anotan silencios nuevos.", "Aufzeichnung aus: neue Stille wird nicht notiert.", "Enregistrement désactivé : aucun nouveau silence n’est noté.", "Registrazione disattivata: nessun nuovo silenzio viene annotato.", "記録は無効です。新しい無音は記録されません。", "记录已关闭：不再记录新的静音。", "O registo está desligado: não se anotam novos silêncios."],
  empty: ["No silence has been recorded.", "No se ha registrado ningún silencio.", "Keine Stille aufgezeichnet.", "Aucun silence enregistré.", "Nessun silenzio registrato.", "記録された無音はありません。", "没有静音记录。", "Nenhum silêncio registado."],
  node: ["Node", "Nodo", "Knoten", "Nœud", "Nodo", "ノード", "节点", "Nó"],
  ongoing: ["Still silent", "Sigue en silencio", "Noch still", "Toujours silencieux", "Ancora in silenzio", "無音継続中", "仍在静音", "Ainda em silêncio"],
  noService: ["This server does not offer the silence log: update NEXUSWAVE-SERVER.", "Este servidor no ofrece el registro de silencios: actualiza NEXUSWAVE-SERVER.", "Dieser Server bietet kein Stille-Protokoll: NEXUSWAVE-SERVER aktualisieren.", "Ce serveur n’offre pas le journal des silences : mettez à jour NEXUSWAVE-SERVER.", "Questo server non offre il registro dei silenzi: aggiornare NEXUSWAVE-SERVER.", "このサーバーには無音ログがありません。NEXUSWAVE-SERVER を更新してください。", "此服务器没有静音记录功能：请更新 NEXUSWAVE-SERVER。", "Este servidor não tem registo de silêncios: atualize o NEXUSWAVE-SERVER."],
  notSaved: ["The server did not take the change.", "El servidor no ha aceptado el cambio.", "Der Server hat die Änderung nicht angenommen.", "Le serveur n’a pas accepté la modification.", "Il server non ha accettato la modifica.", "サーバーが変更を受け付けませんでした。", "服务器未接受更改。", "O servidor não aceitou a alteração."],
} satisfies Record<string, Row>;

export type SilenceKey = keyof typeof T;
export const silenceTexts = (language: Language): Record<string, string> =>
  Object.fromEntries(Object.entries(T).map(([key, row]) => [key, row[ORDER.indexOf(language)] ?? row[0]]));
export const silenceText = (language: Language) => (key: SilenceKey): string => T[key][ORDER.indexOf(language)] ?? T[key][0];
