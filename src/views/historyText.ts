// NEXUSWAVE-STUDIO - texts of the history of readings, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

const english = {
  title: "History",
  node: "Node",
  range: "Time range",
  csv: "Download CSV",
  retention: "The server keeps {hours} h of readings, one point every {step} s.",
  lowest: "Lowest",
  mean: "Mean",
  highest: "Highest",
  last: "Last",
  simulated: "Simulated",
  empty: "The server has not kept any reading yet.",
  emptyRange: "No reading in this time range.",
  off: "The history is switched off on the server.",
  noService: "This server does not offer the history of readings.",
  mpx: "MPX",
  source: "Source",
  processing: "Processing",
  chain: "Audio chain",
  transmitter: "Transmitter", forward_power_w: "Forward power (W)", reflected_power_w: "Reflected power (W)", swr: "SWR", pa_temperature_c: "Amplifier temperature (°C)", exhaust_temperature_c: "Exhaust temperature (°C)", supply_voltage_v: "Supply voltage (V)", drain_current_a: "Drain current (A)", consumption_w: "Consumption (W)", frequency_mhz: "Frequency (MHz)", power_setpoint_w: "Power setpoint (W)", power_max_w: "Node maximum (W)", interlock_open: "Interlock open (0 or 1)", muted: "Muted (0 or 1)", fault_active: "Fault (0 or 1)",
  level_dbfs: "Level (dBFS)",
  peak_level: "Peak level",
  deviation_khz: "Deviation (kHz)",
  pilot_percent: "Stereo pilot (%)",
  rds_percent: "RDS injection (%)",
  temperature: "Temperature (\u00b0C)",
  buffer_fill: "Buffer fill (0 to 1)",
  rtp_loss_percent: "RTP packet loss (%)",
  sync_error_us: "Playout time error (µs)", path_a_up: "Path A", path_b_up: "Path B", path_a_missed: "Packets missed on A", path_b_missed: "Packets missed on B", path_differential_ms: "Difference between paths (ms)", clock_drift_ppm: "Clock drift (ppm)",
  rtp_received: "RTP packets received",
  rtp_lost: "RTP packets lost",
  rtp_reordered: "RTP packets reordered",
  limiter_active: "Peak limiter acting (0 to 1)",
};

export type HistoryTexts = typeof english;

export const HISTORY_TEXTS: Record<Language, HistoryTexts> = {
  en: english,
  es: {
    title: "Histórico", node: "Nodo", range: "Intervalo", csv: "Descargar CSV", lowest: "Mínimo", mean: "Media", highest: "Máximo", last: "Último", simulated: "Simulado", retention: "El servidor guarda {hours} h de lecturas, un punto cada {step} s.",
    empty: "El servidor todavía no ha guardado ninguna lectura.", emptyRange: "No hay lecturas en este intervalo.", off: "El histórico está desactivado en el servidor.", noService: "Este servidor no ofrece el histórico de lecturas.",
    mpx: "MPX", source: "Fuente", processing: "Procesado", chain: "Cadena de audio",
    transmitter: "Transmisor", forward_power_w: "Potencia directa (W)", reflected_power_w: "Potencia reflejada (W)", swr: "ROE", pa_temperature_c: "Temperatura del amplificador (°C)", exhaust_temperature_c: "Temperatura de salida de aire (°C)", supply_voltage_v: "Tensión de alimentación (V)", drain_current_a: "Corriente de drenador (A)", consumption_w: "Consumo (W)", frequency_mhz: "Frecuencia (MHz)", power_setpoint_w: "Consigna de potencia (W)", power_max_w: "Máximo del nodo (W)", interlock_open: "Enclavamiento abierto (0 o 1)", muted: "Silenciado (0 o 1)", fault_active: "Avería (0 o 1)",
    level_dbfs: "Nivel (dBFS)", peak_level: "Nivel de pico", deviation_khz: "Desviación (kHz)", pilot_percent: "Piloto estéreo (%)", rds_percent: "Inyección RDS (%)", temperature: "Temperatura (\u00b0C)",
    buffer_fill: "Llenado del búfer (0 a 1)", rtp_loss_percent: "Pérdida de paquetes RTP (%)", sync_error_us: "Error del tiempo de reproducción (µs)", path_a_up: "Camino A", path_b_up: "Camino B", path_a_missed: "Paquetes perdidos en A", path_b_missed: "Paquetes perdidos en B", path_differential_ms: "Diferencia entre caminos (ms)", clock_drift_ppm: "Deriva de reloj (ppm)", rtp_received: "Paquetes RTP recibidos", rtp_lost: "Paquetes RTP perdidos", rtp_reordered: "Paquetes RTP desordenados", limiter_active: "Limitador de picos actuando (0 a 1)",
  },
  de: {
    title: "Verlauf", node: "Knoten", range: "Zeitraum", csv: "CSV herunterladen", lowest: "Minimum", mean: "Mittel", highest: "Maximum", last: "Zuletzt", simulated: "Simuliert", retention: "Der Server behält {hours} h Messwerte, ein Punkt je {step} s.",
    empty: "Der Server hat noch keine Messwerte gespeichert.", emptyRange: "Keine Messwerte in diesem Zeitraum.", off: "Der Verlauf ist auf dem Server abgeschaltet.", noService: "Dieser Server bietet keinen Messwertverlauf.",
    mpx: "MPX", source: "Quelle", processing: "Verarbeitung", chain: "Audiokette",
    transmitter: "Sender", forward_power_w: "Vorlaufleistung (W)", reflected_power_w: "Rücklaufleistung (W)", swr: "SWR", pa_temperature_c: "Verstärkertemperatur (°C)", exhaust_temperature_c: "Ablufttemperatur (°C)", supply_voltage_v: "Versorgungsspannung (V)", drain_current_a: "Drainstrom (A)", consumption_w: "Verbrauch (W)", frequency_mhz: "Frequenz (MHz)", power_setpoint_w: "Leistungssollwert (W)", power_max_w: "Maximum des Knotens (W)", interlock_open: "Verriegelung offen (0 oder 1)", muted: "Stumm (0 oder 1)", fault_active: "Störung (0 oder 1)",
    level_dbfs: "Pegel (dBFS)", peak_level: "Spitzenpegel", deviation_khz: "Hub (kHz)", pilot_percent: "Stereo-Pilotton (%)", rds_percent: "RDS-Anteil (%)", temperature: "Temperatur (\u00b0C)",
    buffer_fill: "Pufferfüllung (0 bis 1)", rtp_loss_percent: "RTP-Paketverlust (%)", sync_error_us: "Abweichung der Wiedergabezeit (µs)", path_a_up: "Pfad A", path_b_up: "Pfad B", path_a_missed: "Fehlende Pakete auf A", path_b_missed: "Fehlende Pakete auf B", path_differential_ms: "Differenz zwischen den Pfaden (ms)", clock_drift_ppm: "Taktabweichung (ppm)", rtp_received: "Empfangene RTP-Pakete", rtp_lost: "Verlorene RTP-Pakete", rtp_reordered: "Umsortierte RTP-Pakete", limiter_active: "Spitzenbegrenzer aktiv (0 bis 1)",
  },
  fr: {
    title: "Historique", node: "Nœud", range: "Période", csv: "Télécharger le CSV", lowest: "Minimum", mean: "Moyenne", highest: "Maximum", last: "Dernier", simulated: "Simulé", retention: "Le serveur conserve {hours} h de mesures, un point toutes les {step} s.",
    empty: "Le serveur n'a encore conservé aucune mesure.", emptyRange: "Aucune mesure sur cette période.", off: "L'historique est désactivé sur le serveur.", noService: "Ce serveur ne propose pas l'historique des mesures.",
    mpx: "MPX", source: "Source", processing: "Traitement", chain: "Chaîne audio",
    transmitter: "Émetteur", forward_power_w: "Puissance directe (W)", reflected_power_w: "Puissance réfléchie (W)", swr: "ROS", pa_temperature_c: "Température de l’amplificateur (°C)", exhaust_temperature_c: "Température de l’air extrait (°C)", supply_voltage_v: "Tension d’alimentation (V)", drain_current_a: "Courant de drain (A)", consumption_w: "Consommation (W)", frequency_mhz: "Fréquence (MHz)", power_setpoint_w: "Consigne de puissance (W)", power_max_w: "Maximum du nœud (W)", interlock_open: "Verrouillage ouvert (0 ou 1)", muted: "Muet (0 ou 1)", fault_active: "Défaut (0 ou 1)",
    level_dbfs: "Niveau (dBFS)", peak_level: "Niveau de crête", deviation_khz: "Excursion (kHz)", pilot_percent: "Pilote stéréo (%)", rds_percent: "Injection RDS (%)", temperature: "Température (\u00b0C)",
    buffer_fill: "Remplissage du tampon (0 à 1)", rtp_loss_percent: "Perte de paquets RTP (%)", sync_error_us: "Erreur de l'instant de restitution (µs)", path_a_up: "Chemin A", path_b_up: "Chemin B", path_a_missed: "Paquets manquants sur A", path_b_missed: "Paquets manquants sur B", path_differential_ms: "Écart entre les chemins (ms)", clock_drift_ppm: "Dérive d'horloge (ppm)", rtp_received: "Paquets RTP reçus", rtp_lost: "Paquets RTP perdus", rtp_reordered: "Paquets RTP réordonnés", limiter_active: "Limiteur de crête actif (0 à 1)",
  },
  it: {
    title: "Storico", node: "Nodo", range: "Intervallo", csv: "Scarica CSV", lowest: "Minimo", mean: "Media", highest: "Massimo", last: "Ultimo", simulated: "Simulato", retention: "Il server conserva {hours} h di letture, un punto ogni {step} s.",
    empty: "Il server non ha ancora conservato alcuna lettura.", emptyRange: "Nessuna lettura in questo intervallo.", off: "Lo storico è disattivato sul server.", noService: "Questo server non offre lo storico delle letture.",
    mpx: "MPX", source: "Sorgente", processing: "Elaborazione", chain: "Catena audio",
    transmitter: "Trasmettitore", forward_power_w: "Potenza diretta (W)", reflected_power_w: "Potenza riflessa (W)", swr: "ROS", pa_temperature_c: "Temperatura dell’amplificatore (°C)", exhaust_temperature_c: "Temperatura dell’aria in uscita (°C)", supply_voltage_v: "Tensione di alimentazione (V)", drain_current_a: "Corrente di drain (A)", consumption_w: "Consumo (W)", frequency_mhz: "Frequenza (MHz)", power_setpoint_w: "Potenza richiesta (W)", power_max_w: "Massimo del nodo (W)", interlock_open: "Interblocco aperto (0 o 1)", muted: "Muto (0 o 1)", fault_active: "Guasto (0 o 1)",
    level_dbfs: "Livello (dBFS)", peak_level: "Livello di picco", deviation_khz: "Deviazione (kHz)", pilot_percent: "Pilota stereo (%)", rds_percent: "Iniezione RDS (%)", temperature: "Temperatura (\u00b0C)",
    buffer_fill: "Riempimento del buffer (da 0 a 1)", rtp_loss_percent: "Perdita di pacchetti RTP (%)", sync_error_us: "Errore del tempo di riproduzione (µs)", path_a_up: "Percorso A", path_b_up: "Percorso B", path_a_missed: "Pacchetti mancati su A", path_b_missed: "Pacchetti mancati su B", path_differential_ms: "Differenza tra i percorsi (ms)", clock_drift_ppm: "Deriva del clock (ppm)", rtp_received: "Pacchetti RTP ricevuti", rtp_lost: "Pacchetti RTP persi", rtp_reordered: "Pacchetti RTP fuori ordine", limiter_active: "Limitatore di picco attivo (da 0 a 1)",
  },
  ja: {
    title: "履歴", node: "ノード", range: "期間", csv: "CSVをダウンロード", lowest: "最小", mean: "平均", highest: "最大", last: "最新", simulated: "シミュレーション", retention: "サーバーは{hours}時間分の測定値を{step}秒ごとに保存します。",
    empty: "サーバーにはまだ測定値が保存されていません。", emptyRange: "この期間の測定値はありません。", off: "サーバーの履歴は無効です。", noService: "このサーバーは測定値の履歴を提供していません。",
    mpx: "MPX", source: "ソース", processing: "プロセッシング", chain: "音声チェーン",
    transmitter: "送信機", forward_power_w: "進行波電力 (W)", reflected_power_w: "反射波電力 (W)", swr: "SWR", pa_temperature_c: "アンプ温度 (°C)", exhaust_temperature_c: "排気温度 (°C)", supply_voltage_v: "電源電圧 (V)", drain_current_a: "ドレイン電流 (A)", consumption_w: "消費電力 (W)", frequency_mhz: "周波数 (MHz)", power_setpoint_w: "出力設定値 (W)", power_max_w: "ノードの最大値 (W)", interlock_open: "インターロック開放 (0/1)", muted: "ミュート (0/1)", fault_active: "故障 (0/1)",
    level_dbfs: "レベル（dBFS）", peak_level: "ピークレベル", deviation_khz: "周波数偏移（kHz）", pilot_percent: "ステレオパイロット（%）", rds_percent: "RDS注入量（%）", temperature: "温度（\u00b0C）",
    buffer_fill: "バッファ使用量（0～1）", rtp_loss_percent: "RTPパケット損失（%）", sync_error_us: "再生時刻の誤差（µs）", path_a_up: "経路A", path_b_up: "経路B", path_a_missed: "Aで欠落したパケット", path_b_missed: "Bで欠落したパケット", path_differential_ms: "経路間の差（ms）", clock_drift_ppm: "クロックドリフト（ppm）", rtp_received: "受信RTPパケット", rtp_lost: "損失RTPパケット", rtp_reordered: "順序が入れ替わったRTPパケット", limiter_active: "ピークリミッター動作（0～1）",
  },
  zh: {
    title: "历史记录", node: "节点", range: "时间范围", csv: "下载 CSV", lowest: "最小值", mean: "平均值", highest: "最大值", last: "最新值", simulated: "模拟", retention: "服务器保留 {hours} 小时的读数，每 {step} 秒一个点。",
    empty: "服务器尚未保存任何读数。", emptyRange: "此时间范围内没有读数。", off: "服务器上的历史记录已关闭。", noService: "此服务器不提供读数历史记录。",
    mpx: "MPX", source: "信号源", processing: "音频处理", chain: "音频链路",
    transmitter: "发射机", forward_power_w: "正向功率 (W)", reflected_power_w: "反射功率 (W)", swr: "驻波比", pa_temperature_c: "功放温度 (°C)", exhaust_temperature_c: "排风温度 (°C)", supply_voltage_v: "供电电压 (V)", drain_current_a: "漏极电流 (A)", consumption_w: "耗电 (W)", frequency_mhz: "频率 (MHz)", power_setpoint_w: "功率设定值 (W)", power_max_w: "节点上限 (W)", interlock_open: "联锁断开 (0 或 1)", muted: "静音 (0 或 1)", fault_active: "故障 (0 或 1)",
    level_dbfs: "电平（dBFS）", peak_level: "峰值电平", deviation_khz: "频偏（kHz）", pilot_percent: "立体声导频（%）", rds_percent: "RDS 注入量（%）", temperature: "温度（\u00b0C）",
    buffer_fill: "缓冲区占用（0 到 1）", rtp_loss_percent: "RTP 丢包率（%）", sync_error_us: "播放时间误差（µs）", path_a_up: "路径A", path_b_up: "路径B", path_a_missed: "路径A丢失的包", path_b_missed: "路径B丢失的包", path_differential_ms: "路径间差值（ms）", clock_drift_ppm: "时钟漂移（ppm）", rtp_received: "已接收 RTP 包", rtp_lost: "丢失 RTP 包", rtp_reordered: "乱序 RTP 包", limiter_active: "峰值限制器动作（0 到 1）",
  },
  pt: {
    title: "Histórico", node: "Nó", range: "Intervalo", csv: "Transferir CSV", lowest: "Mínimo", mean: "Média", highest: "Máximo", last: "Último", simulated: "Simulado", retention: "O servidor guarda {hours} h de leituras, um ponto a cada {step} s.",
    empty: "O servidor ainda não guardou nenhuma leitura.", emptyRange: "Não há leituras neste intervalo.", off: "O histórico está desativado no servidor.", noService: "Este servidor não disponibiliza o histórico de leituras.",
    mpx: "MPX", source: "Fonte", processing: "Processamento", chain: "Cadeia de áudio",
    transmitter: "Transmissor", forward_power_w: "Potência direta (W)", reflected_power_w: "Potência refletida (W)", swr: "ROE", pa_temperature_c: "Temperatura do amplificador (°C)", exhaust_temperature_c: "Temperatura do ar de saída (°C)", supply_voltage_v: "Tensão de alimentação (V)", drain_current_a: "Corrente de dreno (A)", consumption_w: "Consumo (W)", frequency_mhz: "Frequência (MHz)", power_setpoint_w: "Potência pedida (W)", power_max_w: "Máximo do nó (W)", interlock_open: "Encravamento aberto (0 ou 1)", muted: "Silenciado (0 ou 1)", fault_active: "Avaria (0 ou 1)",
    level_dbfs: "Nível (dBFS)", peak_level: "Nível de pico", deviation_khz: "Desvio (kHz)", pilot_percent: "Piloto estéreo (%)", rds_percent: "Injeção RDS (%)", temperature: "Temperatura (\u00b0C)",
    buffer_fill: "Enchimento do buffer (0 a 1)", rtp_loss_percent: "Perda de pacotes RTP (%)", sync_error_us: "Erro do tempo de reprodução (µs)", path_a_up: "Caminho A", path_b_up: "Caminho B", path_a_missed: "Pacotes em falta em A", path_b_missed: "Pacotes em falta em B", path_differential_ms: "Diferença entre caminhos (ms)", clock_drift_ppm: "Desvio de relógio (ppm)", rtp_received: "Pacotes RTP recebidos", rtp_lost: "Pacotes RTP perdidos", rtp_reordered: "Pacotes RTP fora de ordem", limiter_active: "Limitador de picos a atuar (0 a 1)",
  },
};

/** The name of a reading of the contract in the language; one the console does not know is shown as the node sends it. */
export const metricName = (texts: HistoryTexts, metric: string): string => (Object.hasOwn(texts, metric) ? texts[metric as keyof HistoryTexts] : metric);
