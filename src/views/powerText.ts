// NEXUSWAVE-STUDIO - texts of the power timetable, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import type { Language } from "../locales/index";

// en, es, de, fr, it, ja, zh, pt-PT
type Row = readonly [string, string, string, string, string, string, string, string];
const ORDER: readonly Language[] = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];

const T = {
  title: ["Power timetable", "Horario de potencia", "Leistungszeitplan", "Horaire de puissance", "Orario di potenza", "出力スケジュール", "功率时间表", "Horário de potência"],
  simulated: ["The timetable never switches RF on. Sending to the node is off from the factory, and today only a node with simulated readings takes an order.", "El horario nunca enciende la RF. El envío al nodo viene apagado de fábrica y hoy solo un nodo con lecturas simuladas admite la orden.", "Der Zeitplan schaltet nie HF ein. Das Senden an den Knoten ist ab Werk aus, und derzeit nimmt nur ein simulierender Knoten einen Befehl an.", "L'horaire n'active jamais la RF. L'envoi au nœud est désactivé d'usine et seul un nœud simulé accepte aujourd'hui un ordre.", "L'orario non accende mai la RF. L'invio al nodo è spento di fabbrica e oggi solo un nodo simulato accetta un ordine.", "スケジュールが RF を入れることはありません。ノードへの送信は出荷時無効で、現在命令を受けるのはシミュレーション中のノードだけです。", "时间表永远不会开启射频。向节点发送出厂时关闭，目前只有处于模拟状态的节点接受指令。", "O horário nunca liga a RF. O envio ao nó vem desligado de fábrica e hoje só um nó com leituras simuladas aceita uma ordem."],
  node: ["Transmitter node", "Nodo del transmisor", "Senderknoten", "Nœud émetteur", "Nodo trasmettitore", "送信機ノード", "发射机节点", "Nó do transmissor"],
  choose: ["Choose a node", "Elige un nodo", "Knoten wählen", "Choisir un nœud", "Scegli un nodo", "ノードを選択", "选择节点", "Escolher um nó"],
  profile: ["Profile", "Perfil", "Profil", "Profil", "Profilo", "プロファイル", "配置档", "Perfil"],
  basic: ["Basic", "Básico", "Einfach", "Basique", "Base", "基本", "基本", "Básico"],
  intermediate: ["Intermediate", "Intermedio", "Mittel", "Intermédiaire", "Intermedio", "中級", "中级", "Intermédio"],
  advanced: ["Advanced", "Avanzado", "Fortgeschritten", "Avancé", "Avanzato", "上級", "高级", "Avançado"],
  complete: ["Complete", "Completo", "Vollständig", "Complet", "Completo", "完全", "完整", "Completo"],
  hidden: ["settings of higher profiles are kept", "ajustes de perfiles superiores se conservan", "Einstellungen höherer Profile bleiben erhalten", "réglages des profils supérieurs sont conservés", "impostazioni di profili superiori sono conservate", "件の上位プロファイルの設定は保持されます", "项更高配置档的设置会保留", "definições de perfis superiores são mantidas"],
  on: ["Timetable on", "Horario activado", "Zeitplan aktiv", "Horaire activé", "Orario attivo", "スケジュールを有効にする", "启用时间表", "Horário ativo"],
  max: ["Maximum power (W)", "Potencia máxima (W)", "Maximale Leistung (W)", "Puissance maximale (W)", "Potenza massima (W)", "最大出力 (W)", "最大功率 (W)", "Potência máxima (W)"],
  usual: ["Power outside the slots (W)", "Potencia fuera de las franjas (W)", "Leistung außerhalb der Zeitfenster (W)", "Puissance hors plages (W)", "Potenza fuori dalle fasce (W)", "時間帯以外の出力 (W)", "时段外功率 (W)", "Potência fora das faixas (W)"],
  slot: ["Time slot", "Franja", "Zeitfenster", "Plage", "Fascia", "時間帯", "时段", "Faixa"],
  from: ["From", "Desde", "Von", "De", "Dalle", "開始", "从", "Das"],
  to: ["To", "Hasta", "Bis", "À", "Alle", "終了", "到", "Às"],
  power: ["Power (W)", "Potencia (W)", "Leistung (W)", "Puissance (W)", "Potenza (W)", "出力 (W)", "功率 (W)", "Potência (W)"],
  enabled: ["On", "Activa", "Aktiv", "Active", "Attiva", "有効", "启用", "Ativa"],
  days: ["Days (none: every day)", "Días (ninguno: todos)", "Tage (keiner: jeden Tag)", "Jours (aucun : tous)", "Giorni (nessuno: tutti)", "曜日（未選択は毎日）", "星期（不选则每天）", "Dias (nenhum: todos)"],
  date_from: ["First date", "Fecha inicial", "Erstes Datum", "Première date", "Prima data", "開始日", "起始日期", "Data inicial"],
  date_to: ["Last date", "Fecha final", "Letztes Datum", "Dernière date", "Ultima data", "終了日", "结束日期", "Data final"],
  priority: ["Priority (0 first)", "Prioridad (0 primero)", "Priorität (0 zuerst)", "Priorité (0 d'abord)", "Priorità (0 prima)", "優先度（0 が先）", "优先级（0 最先）", "Prioridade (0 primeiro)"],
  ramp: ["Ramp (seconds per change)", "Rampa (segundos por cambio)", "Rampe (Sekunden je Änderung)", "Rampe (secondes par changement)", "Rampa (secondi per cambio)", "変化時間（秒）", "渐变（每次变化秒数）", "Rampa (segundos por mudança)"],
  byHand: ["Power by hand until", "Potencia manual hasta", "Leistung von Hand bis", "Puissance manuelle jusqu'à", "Potenza manuale fino a", "手動出力の終了時刻", "手动功率持续到", "Potência manual até"],
  clear: ["Back to the timetable", "Volver al horario", "Zurück zum Zeitplan", "Revenir à l'horaire", "Torna all'orario", "スケジュールに戻す", "返回时间表", "Voltar ao horário"],
  level: ["Level asked now", "Nivel pedido ahora", "Aktuell verlangte Leistung", "Niveau demandé", "Livello richiesto ora", "現在の指定出力", "当前要求功率", "Nível pedido agora"],
  next: ["Next change", "Próximo cambio", "Nächste Änderung", "Prochain changement", "Prossimo cambio", "次の変更", "下次变化", "Próxima mudança"],
  override: ["by hand", "manual", "von Hand", "manuel", "manuale", "手動", "手动", "manual"],
  byslot: ["time slot", "franja", "Zeitfenster", "plage", "fascia", "時間帯", "时段", "faixa"],
  default: ["outside the slots", "fuera de las franjas", "außerhalb der Zeitfenster", "hors plages", "fuori dalle fasce", "時間帯以外", "时段外", "fora das faixas"],
  clockOff: ["The clock of the server is not set: the power is kept as it is.", "El reloj del servidor no está en hora: se mantiene la potencia actual.", "Die Serveruhr ist nicht gestellt: die Leistung bleibt unverändert.", "L'horloge du serveur n'est pas à l'heure : la puissance est conservée.", "L'orologio del server non è impostato: la potenza resta com'è.", "サーバーの時刻が未設定のため、出力を維持します。", "服务器时钟未设置：保持当前功率。", "O relógio do servidor não está acertado: a potência mantém-se."],
  week: ["Week", "Semana", "Woche", "Semaine", "Settimana", "週", "一周", "Semana"],
  changes: ["Last changes", "Últimos cambios", "Letzte Änderungen", "Derniers changements", "Ultimi cambi", "最近の変更", "最近变化", "Últimas mudanças"],
  over: ["A power is over the maximum: the server refuses it.", "Hay una potencia por encima del máximo: el servidor la rechaza.", "Eine Leistung liegt über dem Maximum: der Server lehnt ab.", "Une puissance dépasse le maximum : le serveur refuse.", "Una potenza supera il massimo: il server la rifiuta.", "最大出力を超える値はサーバーが拒否します。", "有功率超过最大值：服务器会拒绝。", "Há uma potência acima do máximo: o servidor recusa."],
  readOnly: ["Only an administrator or a technician can change it.", "Solo un administrador o un técnico puede cambiarlo.", "Nur Administrator oder Techniker können ändern.", "Seul un administrateur ou un technicien peut modifier.", "Solo un amministratore o un tecnico può modificarlo.", "変更できるのは管理者か技術者だけです。", "只有管理员或技术员可以修改。", "Só um administrador ou um técnico pode alterar."],
  add: ["Add", "Añadir", "Hinzufügen", "Ajouter", "Aggiungi", "追加", "添加", "Adicionar"],
  remove: ["Remove", "Quitar", "Entfernen", "Retirer", "Rimuovi", "削除", "删除", "Remover"],
  up: ["Move up", "Subir", "Nach oben", "Monter", "Su", "上へ", "上移", "Subir"],
  save: ["Save timetable", "Guardar horario", "Zeitplan speichern", "Enregistrer l'horaire", "Salva orario", "スケジュールを保存", "保存时间表", "Guardar horário"],
  saved: ["Saved.", "Guardado.", "Gespeichert.", "Enregistré.", "Salvato.", "保存しました。", "已保存。", "Guardado."],
  refresh: ["Refresh", "Actualizar", "Aktualisieren", "Actualiser", "Aggiorna", "更新", "刷新", "Atualizar"],
  failed: ["The server did not accept or answer.", "El servidor no ha aceptado o no ha respondido.", "Der Server hat nicht angenommen oder geantwortet.", "Le serveur n'a pas accepté ou répondu.", "Il server non ha accettato o risposto.", "サーバーが受け付けないか応答しません。", "服务器未接受或未响应。", "O servidor não aceitou nem respondeu."],
} satisfies Record<string, Row>;

export type PowerKey = keyof typeof T;
export const powerTexts = (language: Language): Record<string, string> =>
  Object.fromEntries(Object.entries(T).map(([key, row]) => [key, row[ORDER.indexOf(language)] ?? row[0]]));
export const powerText = (language: Language) => (key: PowerKey): string => T[key][ORDER.indexOf(language)] ?? T[key][0];
