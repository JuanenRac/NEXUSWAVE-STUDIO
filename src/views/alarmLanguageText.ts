// NEXUSWAVE-STUDIO - texts of the choice of the language of the alarm messages, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

export const ALARM_LANGUAGE_TEXTS: Record<Language, { label: string; asSent: string; failed: string }> = {
  en: { label: "Language of the alarm messages on other screens", asSent: "As the nodes write them", failed: "It could not be done." },
  es: { label: "Idioma de los mensajes de alarma en otras pantallas", asSent: "Como los escriben los nodos", failed: "No se ha podido hacer." },
  de: { label: "Sprache der Alarmmeldungen auf anderen Bildschirmen", asSent: "Wie die Knoten sie schreiben", failed: "Das war nicht möglich." },
  fr: { label: "Langue des messages d’alarme sur les autres écrans", asSent: "Tels que les nœuds les écrivent", failed: "Impossible de le faire." },
  it: { label: "Lingua dei messaggi di allarme sugli altri schermi", asSent: "Come li scrivono i nodi", failed: "Non è stato possibile." },
  ja: { label: "他の画面に表示する警報メッセージの言語", asSent: "ノードが送ったまま", failed: "実行できませんでした。" },
  zh: { label: "其他屏幕上告警消息的语言", asSent: "按节点原文", failed: "无法完成。" },
  pt: { label: "Idioma das mensagens de alarme noutros ecrãs", asSent: "Como os nós as escrevem", failed: "Não foi possível." },
};
