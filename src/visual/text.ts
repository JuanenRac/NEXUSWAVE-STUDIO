// NEXUSWAVE-STUDIO - the words of the drawings (signal path, network paths, timelines and cards), in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

const english = {
  signalPath: "Signal path",
  signalHint: "Choose a stage to see its readings.",
  input: "Audio input",
  processing: "Processing",
  transmitter: "Transmitter",
  noReading: "No reading",
  stateOk: "Normal",
  stateWarn: "Check",
  stateOff: "No data",
  openSection: "Open the section",
  node: "Node",
  output: "Output",
  peak: "Peak",
  tableView: "Table",
  listView: "List",
  share: "Share of the time shown",
  week: "Week",
};

export type VisualTexts = typeof english;

export const VISUAL_TEXTS: Record<Language, VisualTexts> = {
  en: english,
  es: {
    signalPath: "Recorrido de la señal", signalHint: "Elige una etapa para ver sus lecturas.", input: "Entrada de audio", processing: "Procesado", transmitter: "Transmisor", noReading: "Sin lectura",
    stateOk: "Normal", stateWarn: "Revisar", stateOff: "Sin datos", openSection: "Abrir la sección", node: "Nodo", output: "Salida", peak: "Pico", tableView: "Tabla", listView: "Lista", share: "Reparto del tiempo mostrado", week: "Semana",
  },
  de: {
    signalPath: "Signalweg", signalHint: "Wählen Sie eine Stufe, um ihre Messwerte zu sehen.", input: "Audioeingang", processing: "Verarbeitung", transmitter: "Sender", noReading: "Kein Messwert",
    stateOk: "Normal", stateWarn: "Prüfen", stateOff: "Keine Daten", openSection: "Bereich öffnen", node: "Knoten", output: "Ausgang", peak: "Spitze", tableView: "Tabelle", listView: "Liste", share: "Anteil an der gezeigten Zeit", week: "Woche",
  },
  fr: {
    signalPath: "Parcours du signal", signalHint: "Choisissez un étage pour voir ses mesures.", input: "Entrée audio", processing: "Traitement", transmitter: "Émetteur", noReading: "Pas de mesure",
    stateOk: "Normal", stateWarn: "À vérifier", stateOff: "Pas de données", openSection: "Ouvrir la section", node: "Nœud", output: "Sortie", peak: "Crête", tableView: "Tableau", listView: "Liste", share: "Part du temps affiché", week: "Semaine",
  },
  it: {
    signalPath: "Percorso del segnale", signalHint: "Scegli uno stadio per vederne le letture.", input: "Ingresso audio", processing: "Elaborazione", transmitter: "Trasmettitore", noReading: "Nessuna lettura",
    stateOk: "Normale", stateWarn: "Da controllare", stateOff: "Nessun dato", openSection: "Apri la sezione", node: "Nodo", output: "Uscita", peak: "Picco", tableView: "Tabella", listView: "Elenco", share: "Quota del tempo mostrato", week: "Settimana",
  },
  ja: {
    signalPath: "信号の経路", signalHint: "段を選ぶと測定値が表示されます。", input: "音声入力", processing: "音声処理", transmitter: "送信機", noReading: "測定値なし",
    stateOk: "正常", stateWarn: "要確認", stateOff: "データなし", openSection: "画面を開く", node: "ノード", output: "出力", peak: "ピーク", tableView: "表", listView: "一覧", share: "表示期間に占める割合", week: "週",
  },
  zh: {
    signalPath: "信号路径", signalHint: "选择一个环节查看其读数。", input: "音频输入", processing: "处理", transmitter: "发射机", noReading: "无读数",
    stateOk: "正常", stateWarn: "需检查", stateOff: "无数据", openSection: "打开该页面", node: "节点", output: "输出", peak: "峰值", tableView: "表格", listView: "列表", share: "占所示时间的比例", week: "一周",
  },
  pt: {
    signalPath: "Percurso do sinal", signalHint: "Escolha uma etapa para ver as suas leituras.", input: "Entrada de áudio", processing: "Processamento", transmitter: "Emissor", noReading: "Sem leitura",
    stateOk: "Normal", stateWarn: "Verificar", stateOff: "Sem dados", openSection: "Abrir a secção", node: "Nó", output: "Saída", peak: "Pico", tableView: "Tabela", listView: "Lista", share: "Parte do tempo apresentado", week: "Semana",
  },
};
