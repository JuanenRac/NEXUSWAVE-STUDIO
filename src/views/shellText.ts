// NEXUSWAVE-STUDIO - the words of the frame around the sections and of the sign-in screen, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

const english = {
  console: "Studio console", collapse: "Collapse the menu", expand: "Expand the menu", version: "Version", linked: "Server synchronized", unlinked: "No link with the server", simulation: "Simulation",
  tagline: "Audio chain and FM network console", heroTitle: "Chain operations", heroText: "The audio chain at a glance: nodes, levels, composite signal and alarms.",
};

export type ShellTexts = typeof english;

export const SHELL_TEXTS: Record<Language, ShellTexts> = {
  en: english,
  es: { console: "Consola del estudio", collapse: "Recoger el menú", expand: "Desplegar el menú", version: "Versión", linked: "Servidor sincronizado", unlinked: "Sin enlace con el servidor", simulation: "Simulación", tagline: "Consola de la cadena de audio y la red FM", heroTitle: "Operación de la cadena", heroText: "La cadena de audio de un vistazo: nodos, niveles, señal compuesta y alarmas." },
  de: { console: "Studiokonsole", collapse: "Menü einklappen", expand: "Menü ausklappen", version: "Version", linked: "Server synchronisiert", unlinked: "Keine Verbindung zum Server", simulation: "Simulation", tagline: "Konsole für Audiokette und UKW-Netz", heroTitle: "Betrieb der Kette", heroText: "Die Audiokette auf einen Blick: Knoten, Pegel, Multiplexsignal und Alarme." },
  fr: { console: "Console de studio", collapse: "Réduire le menu", expand: "Déployer le menu", version: "Version", linked: "Serveur synchronisé", unlinked: "Aucune liaison avec le serveur", simulation: "Simulation", tagline: "Console de la chaîne audio et du réseau FM", heroTitle: "Exploitation de la chaîne", heroText: "La chaîne audio en un coup d'œil : nœuds, niveaux, signal composite et alarmes." },
  it: { console: "Console dello studio", collapse: "Riduci il menu", expand: "Espandi il menu", version: "Versione", linked: "Server sincronizzato", unlinked: "Nessun collegamento con il server", simulation: "Simulazione", tagline: "Console della catena audio e della rete FM", heroTitle: "Esercizio della catena", heroText: "La catena audio a colpo d'occhio: nodi, livelli, segnale composito e allarmi." },
  ja: { console: "スタジオコンソール", collapse: "メニューを折りたたむ", expand: "メニューを展開", version: "バージョン", linked: "サーバーと同期中", unlinked: "サーバーに接続できません", simulation: "シミュレーション", tagline: "音声チェーンと FM ネットワークのコンソール", heroTitle: "チェーンの運用", heroText: "音声チェーンを一目で確認：ノード、レベル、コンポジット信号、アラーム。" },
  zh: { console: "演播室控制台", collapse: "收起菜单", expand: "展开菜单", version: "版本", linked: "服务器已同步", unlinked: "与服务器没有连接", simulation: "模拟", tagline: "音频链与 FM 网络控制台", heroTitle: "音频链运行", heroText: "一眼掌握音频链：节点、电平、复合信号和告警。" },
  pt: { console: "Consola do estúdio", collapse: "Recolher o menu", expand: "Expandir o menu", version: "Versão", linked: "Servidor sincronizado", unlinked: "Sem ligação ao servidor", simulation: "Simulação", tagline: "Consola da cadeia de áudio e da rede FM", heroTitle: "Operação da cadeia", heroText: "A cadeia de áudio num relance: nós, níveis, sinal composto e alarmes." },
};
