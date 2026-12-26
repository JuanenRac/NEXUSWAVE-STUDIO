// NEXUSWAVE-STUDIO - texts of the node cards, the legs, the chain groups, the alarm history and the system figures, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

const english = {
  lastHeard: "Last heard",
  lastMessage: "Last message",
  nodeAlarms: "Active alarms of this node",
  noNodeAlarms: "No active alarm",
  inUse: "In use",
  reasons: "Reasons",
  audio: "Audio",
  network: "Network",
  rds: "RDS",
  allNodes: "All nodes",
  allSeverities: "All severities",
  severity: "Severity",
  showMore: "Show more",
  downloadHistory: "Download the history (CSV)",
  noMatch: "Nothing matches the filter.",
  used: "Used",
  level: "Level",
  allLevels: "All levels",
  search: "Search",
  logInfo: "Information",
  logWarn: "Warnings",
  logError: "Errors",
};

export type ConsoleTexts = typeof english;

export const CONSOLE_TEXTS: Record<Language, ConsoleTexts> = {
  en: english,
  es: {
    lastHeard: "Última señal", lastMessage: "Último mensaje", nodeAlarms: "Alarmas activas de este nodo", noNodeAlarms: "Sin alarmas activas",
    inUse: "En uso", reasons: "Motivos", audio: "Audio", network: "Red", rds: "RDS", allNodes: "Todos los nodos", allSeverities: "Todas las gravedades",
    severity: "Gravedad", showMore: "Ver más", downloadHistory: "Descargar el historial (CSV)", noMatch: "Nada coincide con el filtro.", used: "Usado",
    level: "Nivel", allLevels: "Todos los niveles", search: "Buscar", logInfo: "Información", logWarn: "Avisos", logError: "Errores",
  },
  de: {
    lastHeard: "Zuletzt gehört", lastMessage: "Letzte Nachricht", nodeAlarms: "Aktive Alarme dieses Knotens", noNodeAlarms: "Kein aktiver Alarm",
    inUse: "In Verwendung", reasons: "Gründe", audio: "Audio", network: "Netzwerk", rds: "RDS", allNodes: "Alle Knoten", allSeverities: "Alle Schweregrade",
    severity: "Schweregrad", showMore: "Mehr anzeigen", downloadHistory: "Verlauf herunterladen (CSV)", noMatch: "Nichts entspricht dem Filter.", used: "Belegt",
    level: "Stufe", allLevels: "Alle Stufen", search: "Suchen", logInfo: "Information", logWarn: "Warnungen", logError: "Fehler",
  },
  fr: {
    lastHeard: "Dernier signe", lastMessage: "Dernier message", nodeAlarms: "Alarmes actives de ce nœud", noNodeAlarms: "Aucune alarme active",
    inUse: "Utilisée", reasons: "Motifs", audio: "Audio", network: "Réseau", rds: "RDS", allNodes: "Tous les nœuds", allSeverities: "Toutes les gravités",
    severity: "Gravité", showMore: "Afficher plus", downloadHistory: "Télécharger l'historique (CSV)", noMatch: "Rien ne correspond au filtre.", used: "Utilisé",
    level: "Niveau", allLevels: "Tous les niveaux", search: "Rechercher", logInfo: "Information", logWarn: "Avertissements", logError: "Erreurs",
  },
  it: {
    lastHeard: "Ultimo segnale", lastMessage: "Ultimo messaggio", nodeAlarms: "Allarmi attivi di questo nodo", noNodeAlarms: "Nessun allarme attivo",
    inUse: "In uso", reasons: "Motivi", audio: "Audio", network: "Rete", rds: "RDS", allNodes: "Tutti i nodi", allSeverities: "Tutte le gravità",
    severity: "Gravità", showMore: "Mostra altro", downloadHistory: "Scarica lo storico (CSV)", noMatch: "Nulla corrisponde al filtro.", used: "Usato",
    level: "Livello", allLevels: "Tutti i livelli", search: "Cerca", logInfo: "Informazioni", logWarn: "Avvisi", logError: "Errori",
  },
  ja: {
    lastHeard: "最終受信", lastMessage: "最後のメッセージ", nodeAlarms: "このノードの発生中アラーム", noNodeAlarms: "発生中のアラームはありません",
    inUse: "使用中", reasons: "理由", audio: "音声", network: "ネットワーク", rds: "RDS", allNodes: "すべてのノード", allSeverities: "すべての重大度",
    severity: "重大度", showMore: "さらに表示", downloadHistory: "履歴をダウンロード（CSV）", noMatch: "条件に一致するものはありません。", used: "使用量",
    level: "レベル", allLevels: "すべてのレベル", search: "検索", logInfo: "情報", logWarn: "警告", logError: "エラー",
  },
  zh: {
    lastHeard: "最后收到", lastMessage: "最后一条消息", nodeAlarms: "该节点的活动告警", noNodeAlarms: "没有活动告警",
    inUse: "使用中", reasons: "原因", audio: "音频", network: "网络", rds: "RDS", allNodes: "所有节点", allSeverities: "所有级别",
    severity: "级别", showMore: "显示更多", downloadHistory: "下载历史记录（CSV）", noMatch: "没有符合筛选条件的内容。", used: "已用",
    level: "级别", allLevels: "所有级别", search: "搜索", logInfo: "信息", logWarn: "警告", logError: "错误",
  },
  pt: {
    lastHeard: "Último sinal", lastMessage: "Última mensagem", nodeAlarms: "Alarmes ativos deste nó", noNodeAlarms: "Sem alarmes ativos",
    inUse: "Em uso", reasons: "Motivos", audio: "Áudio", network: "Rede", rds: "RDS", allNodes: "Todos os nós", allSeverities: "Todas as gravidades",
    severity: "Gravidade", showMore: "Ver mais", downloadHistory: "Descarregar o histórico (CSV)", noMatch: "Nada corresponde ao filtro.", used: "Usado",
    level: "Nível", allLevels: "Todos os níveis", search: "Procurar", logInfo: "Informação", logWarn: "Avisos", logError: "Erros",
  },
};
