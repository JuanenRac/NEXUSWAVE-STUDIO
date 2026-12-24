// NEXUSWAVE-STUDIO - texts of the level meters, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

const english = {
  meters: "Level meters",
  input: "Input",
  composite: "Composite (MPX)",
  left: "Left",
  right: "Right",
  deviation: "Deviation",
  pilot: "Pilot",
  peak: "Peak",
  rms: "RMS",
  noData: "No level data",
  stale: "No new readings",
  simulated: "SIMULATED",
  silence: "SILENCE",
  clip: "CLIP",
};

export type MeterTexts = typeof english;

export const METER_TEXTS: Record<Language, MeterTexts> = {
  en: english,
  es: { meters: "Vúmetros", input: "Entrada", composite: "Compuesta (MPX)", left: "Izquierda", right: "Derecha", deviation: "Desviación", pilot: "Piloto", peak: "Pico", rms: "RMS", noData: "Sin datos de nivel", stale: "No llegan lecturas nuevas", simulated: "SIMULADO", silence: "SILENCIO", clip: "RECORTE" },
  de: { meters: "Pegelanzeigen", input: "Eingang", composite: "Multiplex (MPX)", left: "Links", right: "Rechts", deviation: "Hub", pilot: "Pilot", peak: "Spitze", rms: "Effektiv", noData: "Keine Pegeldaten", stale: "Keine neuen Messwerte", simulated: "SIMULIERT", silence: "STILLE", clip: "CLIP" },
  fr: { meters: "Vumètres", input: "Entrée", composite: "Composite (MPX)", left: "Gauche", right: "Droite", deviation: "Excursion", pilot: "Pilote", peak: "Crête", rms: "Efficace", noData: "Aucune donnée de niveau", stale: "Plus de nouvelles lectures", simulated: "SIMULÉ", silence: "SILENCE", clip: "ÉCRÊTAGE" },
  it: { meters: "Indicatori di livello", input: "Ingresso", composite: "Composito (MPX)", left: "Sinistro", right: "Destro", deviation: "Deviazione", pilot: "Pilota", peak: "Picco", rms: "RMS", noData: "Nessun dato di livello", stale: "Nessuna nuova lettura", simulated: "SIMULATO", silence: "SILENZIO", clip: "CLIP" },
  ja: { meters: "レベルメーター", input: "入力", composite: "コンポジット（MPX）", left: "左", right: "右", deviation: "周波数偏移", pilot: "パイロット", peak: "ピーク", rms: "実効値", noData: "レベルのデータなし", stale: "新しい測定値がありません", simulated: "シミュレーション", silence: "無音", clip: "クリップ" },
  zh: { meters: "电平表", input: "输入", composite: "复合信号（MPX）", left: "左", right: "右", deviation: "频偏", pilot: "导频", peak: "峰值", rms: "有效值", noData: "无电平数据", stale: "没有新的读数", simulated: "模拟", silence: "静音", clip: "削波" },
  pt: { meters: "Medidores de nível", input: "Entrada", composite: "Composto (MPX)", left: "Esquerda", right: "Direita", deviation: "Desvio", pilot: "Piloto", peak: "Pico", rms: "RMS", noData: "Sem dados de nível", stale: "Não chegam leituras novas", simulated: "SIMULADO", silence: "SILÊNCIO", clip: "CORTE" },
};
