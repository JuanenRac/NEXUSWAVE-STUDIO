// NEXUSWAVE-STUDIO - texts of traffic messages and emergency warnings, in the eight languages.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "../api/client";
import type { Language } from "../locales/index";

// en, es, de, fr, it, ja, zh, pt-PT
type Row = readonly [string, string, string, string, string, string, string, string];
const ORDER: readonly Language[] = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];

const T = {
  unverified: ["Not checked against any TMC or warning receiver.", "No verificado contra ningún receptor de TMC ni de alertas.", "Mit keinem TMC- oder Warnempfänger geprüft.", "Non vérifié avec un récepteur TMC ou d’alerte.", "Non verificato con alcun ricevitore TMC o di allerta.", "TMC や警報の受信機では検証していません。", "未在任何 TMC 或预警接收机上验证。", "Não verificado com nenhum recetor TMC ou de alertas."],
  tmcTitle: ["Traffic messages (TMC)", "Mensajes de tráfico (TMC)", "Verkehrsmeldungen (TMC)", "Messages de trafic (TMC)", "Messaggi sul traffico (TMC)", "交通情報 (TMC)", "交通信息 (TMC)", "Mensagens de trânsito (TMC)"],
  tmcOn: ["Send traffic messages", "Emitir mensajes de tráfico", "Verkehrsmeldungen senden", "Émettre les messages de trafic", "Trasmetti i messaggi sul traffico", "交通情報を送信する", "发送交通信息", "Emitir mensagens de trânsito"],
  ltn: ["Location table number (1 to 63)", "Número de tabla de localizaciones (1 a 63)", "Ortstabellennummer (1 bis 63)", "Numéro de table de localisation (1 à 63)", "Numero della tabella delle località (1-63)", "位置テーブル番号 (1～63)", "位置表编号 (1 至 63)", "Número da tabela de localizações (1 a 63)"],
  sid: ["Service identifier (0 to 63)", "Identificador del servicio (0 a 63)", "Dienstkennung (0 bis 63)", "Identifiant du service (0 à 63)", "Identificatore del servizio (0-63)", "サービス識別子 (0～63)", "服务标识 (0 至 63)", "Identificador do serviço (0 a 63)"],
  afi: ["The alternative frequencies carry the same service", "Las frecuencias alternativas llevan el mismo servicio", "Die Alternativfrequenzen tragen denselben Dienst", "Les fréquences alternatives portent le même service", "Le frequenze alternative portano lo stesso servizio", "代替周波数でも同じサービスを送信", "备用频率承载同一服务", "As frequências alternativas levam o mesmo serviço"],
  scope: ["Scope (letters of INRU)", "Ámbito (letras de INRU)", "Geltungsbereich (Buchstaben aus INRU)", "Portée (lettres parmi INRU)", "Ambito (lettere di INRU)", "範囲 (INRU の文字)", "范围 (INRU 中的字母)", "Âmbito (letras de INRU)"],
  gap: ["Other groups between two TMC groups", "Otros grupos entre dos grupos TMC", "Andere Gruppen zwischen zwei TMC-Gruppen", "Autres groupes entre deux groupes TMC", "Altri gruppi tra due gruppi TMC", "TMC グループ間の他グループ数", "两个 TMC 组之间的其他组数", "Outros grupos entre dois grupos TMC"],
  repeat: ["Times each message is sent (1 to 3)", "Veces que se envía cada mensaje (1 a 3)", "Sendungen je Meldung (1 bis 3)", "Envois de chaque message (1 à 3)", "Invii di ogni messaggio (1-3)", "各メッセージの送信回数 (1～3)", "每条信息发送次数 (1 至 3)", "Vezes que cada mensagem é enviada (1 a 3)"],
  provider: ["Provider name (up to 8)", "Nombre del proveedor (hasta 8)", "Anbietername (bis 8)", "Nom du fournisseur (8 max.)", "Nome del fornitore (max 8)", "事業者名 (8 文字まで)", "提供方名称 (最多 8 个字符)", "Nome do fornecedor (até 8)"],
  tmcMessages: ["Messages, one per line: LOCATION:EVENT:+EXTENT:DURATION:DIVERSION", "Mensajes, uno por línea: LUGAR:SUCESO:+EXTENSIÓN:DURACIÓN:DESVÍO", "Meldungen, eine je Zeile: ORT:EREIGNIS:+AUSDEHNUNG:DAUER:UMLEITUNG", "Messages, un par ligne : LIEU:ÉVÉNEMENT:+ÉTENDUE:DURÉE:DÉVIATION", "Messaggi, uno per riga: LUOGO:EVENTO:+ESTENSIONE:DURATA:DEVIAZIONE", "メッセージ (1 行に 1 件): 地点:事象:+範囲:継続:迂回", "信息，每行一条：位置:事件:+范围:时长:绕行", "Mensagens, uma por linha: LOCAL:EVENTO:+EXTENSÃO:DURAÇÃO:DESVIO"],
  ewsTitle: ["Emergency warnings (EWS)", "Alertas de emergencia (EWS)", "Notfallwarnungen (EWS)", "Alertes d’urgence (EWS)", "Allerte di emergenza (EWS)", "緊急警報 (EWS)", "紧急预警 (EWS)", "Alertas de emergência (EWS)"],
  ewsOn: ["Allow warnings in these settings", "Permitir alertas en estos ajustes", "Warnungen in diesen Einstellungen zulassen", "Autoriser les alertes dans ces réglages", "Consenti le allerte in queste impostazioni", "この設定で警報を許可する", "在此设置中允许预警", "Permitir alertas nestas definições"],
  ewsId: ["Warning channel identification (3 hex digits)", "Identificación del canal de alertas (3 cifras hex)", "Kennung des Warnkanals (3 Hex-Ziffern)", "Identification du canal d’alerte (3 chiffres hexa)", "Identificazione del canale di allerta (3 cifre hex)", "警報チャンネル識別 (16 進 3 桁)", "预警频道标识 (3 位十六进制)", "Identificação do canal de alertas (3 algarismos hex)"],
  maxMin: ["Longest time of an alarm or test, minutes (0: no limit)", "Duración máxima de una alerta o prueba, en minutos (0: sin límite)", "Höchstdauer eines Alarms oder Tests in Minuten (0: unbegrenzt)", "Durée maximale d’une alerte ou d’un test, en minutes (0 : sans limite)", "Durata massima di un allarme o di una prova, in minuti (0: nessun limite)", "警報・テストの最長時間 (分、0 は無制限)", "警报或测试的最长时间（分钟，0 为不限）", "Duração máxima de um alarme ou teste, em minutos (0: sem limite)"],
  ewsMessages: ["Warning groups 9A, one per line: BB:CCCC:DDDD", "Grupos de aviso 9A, uno por línea: BB:CCCC:DDDD", "Warngruppen 9A, eine je Zeile: BB:CCCC:DDDD", "Groupes d’alerte 9A, un par ligne : BB:CCCC:DDDD", "Gruppi di avviso 9A, uno per riga: BB:CCCC:DDDD", "警報グループ 9A (1 行に 1 件): BB:CCCC:DDDD", "预警组 9A，每行一条：BB:CCCC:DDDD", "Grupos de aviso 9A, um por linha: BB:CCCC:DDDD"],
  server: ["Server switches (both off from the factory)", "Interruptores del servidor (ambos apagados de fábrica)", "Schalter des Servers (ab Werk beide aus)", "Interrupteurs du serveur (désactivés d’usine)", "Interruttori del server (spenti di fabbrica)", "サーバーのスイッチ (出荷時はどちらもオフ)", "服务器开关（出厂均关闭）", "Interruptores do servidor (ambos desligados de fábrica)"],
  allowTmc: ["The server may send traffic messages", "El servidor puede enviar mensajes de tráfico", "Der Server darf Verkehrsmeldungen senden", "Le serveur peut envoyer des messages de trafic", "Il server può inviare messaggi sul traffico", "サーバーによる交通情報の送信を許可", "允许服务器发送交通信息", "O servidor pode enviar mensagens de trânsito"],
  allowOperator: ["Operators may start an alarm or a test", "Los operadores pueden iniciar una alarma o prueba", "Bediener dürfen Alarm oder Test starten", "Les opérateurs peuvent lancer une alarme ou un essai", "Gli operatori possono avviare un allarme o una prova", "オペレーターによる警報・試験の開始を許可", "允许操作员启动警报或测试", "Os operadores podem iniciar um alarme ou teste"],
  allowEws: ["The server may send emergency warnings", "El servidor puede enviar alertas de emergencia", "Der Server darf Notfallwarnungen senden", "Le serveur peut envoyer des alertes d’urgence", "Il server può inviare allerte di emergenza", "サーバーによる緊急警報の送信を許可", "允许服务器发送紧急预警", "O servidor pode enviar alertas de emergência"],
  confirm: ["I confirm: receivers act on an alarm", "Confirmo: los receptores actúan ante una alerta", "Ich bestätige: Empfänger reagieren auf einen Alarm", "Je confirme : les récepteurs réagissent à une alerte", "Confermo: i ricevitori reagiscono a un allarme", "確認します：受信機は警報に反応します", "我确认：接收机会对警报作出反应", "Confirmo: os recetores reagem a um alarme"],
  startTest: ["Start a test", "Iniciar una prueba", "Test starten", "Lancer un test", "Avvia una prova", "テストを開始", "开始测试", "Iniciar um teste"],
  startAlarm: ["Start the EMERGENCY ALARM", "Iniciar la ALERTA DE EMERGENCIA", "NOTFALLALARM auslösen", "Déclencher l’ALERTE D’URGENCE", "Avvia l’ALLARME DI EMERGENZA", "緊急警報を開始", "启动紧急警报", "Iniciar o ALARME DE EMERGÊNCIA"],
  alarmOn: ["EMERGENCY ALARM on", "ALERTA DE EMERGENCIA activa en", "NOTFALLALARM aktiv auf", "ALERTE D’URGENCE active sur", "ALLARME DI EMERGENZA attivo su", "緊急警報発令中：", "紧急警报进行中：", "ALARME DE EMERGÊNCIA ativo em"],
  testOn: ["Alarm test on", "Prueba de alerta activa en", "Alarmtest aktiv auf", "Test d’alerte actif sur", "Prova di allarme attiva su", "警報テスト中：", "警报测试进行中：", "Teste de alarme ativo em"],
  since: ["since", "desde", "seit", "depuis", "dalle", "開始", "开始于", "desde"],
  by: ["by", "por", "von", "par", "da", "実行者", "操作人", "por"],
  endsAt: ["ends by itself at", "se apaga sola a las", "endet von selbst um", "s’arrête seule à", "termina da sola alle", "自動終了", "自动结束于", "termina sozinho às"],
  noLimit: ["no time limit", "sin límite de tiempo", "ohne Zeitbegrenzung", "sans limite de durée", "senza limite di tempo", "時間制限なし", "无时间限制", "sem limite de tempo"],
  noAnswer: ["the node has not acknowledged it", "el nodo no la ha confirmado", "der Knoten hat nicht bestätigt", "le nœud n’a pas confirmé", "il nodo non ha confermato", "ノードは未確認です", "节点尚未确认", "o nó não confirmou"],
  end: ["End it now", "Apagarla ahora", "Jetzt beenden", "Arrêter maintenant", "Termina ora", "今すぐ終了", "立即结束", "Terminar agora"],
  endAsk: ["End this warning?", "¿Apagar esta alerta?", "Diese Warnung beenden?", "Arrêter cette alerte ?", "Terminare questo avviso?", "この警報を終了しますか？", "结束此预警？", "Terminar este alerta?"],
  blocked: ["A warning is on at this node: end it before sending other settings.", "Hay una alerta activa en este nodo: apágala antes de enviar otros ajustes.", "Auf diesem Knoten ist eine Warnung aktiv: erst beenden, dann andere Einstellungen senden.", "Une alerte est active sur ce nœud : arrêtez-la avant d’envoyer d’autres réglages.", "Su questo nodo è attivo un avviso: terminalo prima di inviare altre impostazioni.", "このノードで警報中です。終了してから他の設定を送信してください。", "此节点上有预警进行中：请先结束再发送其他设置。", "Há um alerta ativo neste nó: termine-o antes de enviar outras definições."],
  tmcDisabled: ["Traffic messages are switched off in the server.", "Los mensajes de tráfico están apagados en el servidor.", "Verkehrsmeldungen sind im Server ausgeschaltet.", "Les messages de trafic sont désactivés sur le serveur.", "I messaggi sul traffico sono disattivati nel server.", "サーバーで交通情報が無効です。", "服务器已关闭交通信息。", "As mensagens de trânsito estão desligadas no servidor."],
  ewsDisabled: ["Emergency warnings are switched off in the server.", "Las alertas de emergencia están apagadas en el servidor.", "Notfallwarnungen sind im Server ausgeschaltet.", "Les alertes d’urgence sont désactivées sur le serveur.", "Le allerte di emergenza sono disattivate nel server.", "サーバーで緊急警報が無効です。", "服务器已关闭紧急预警。", "Os alertas de emergência estão desligados no servidor."],
  invalid: ["The server refused the traffic message or warning settings.", "El servidor ha rechazado los ajustes de tráfico o de alertas.", "Der Server hat die Verkehrs- oder Warneinstellungen abgelehnt.", "Le serveur a refusé les réglages de trafic ou d’alerte.", "Il server ha rifiutato le impostazioni di traffico o di allerta.", "サーバーが交通情報または警報の設定を拒否しました。", "服务器拒绝了交通信息或预警设置。", "O servidor recusou as definições de trânsito ou de alertas."],
  notSaved: ["The server did not take the change.", "El servidor no ha aceptado el cambio.", "Der Server hat die Änderung nicht angenommen.", "Le serveur n’a pas accepté la modification.", "Il server non ha accettato la modifica.", "サーバーが変更を受け付けませんでした。", "服务器未接受更改。", "O servidor não aceitou a alteração."],
  tmc_invalid: ["Traffic message settings are wrong: table 1 to 63, service 0 to 63, scope, gap, repetitions, provider.", "Ajustes de tráfico incorrectos: tabla 1 a 63, servicio 0 a 63, ámbito, separación, repeticiones, proveedor.", "Verkehrseinstellungen falsch: Tabelle 1–63, Dienst 0–63, Bereich, Abstand, Wiederholungen, Anbieter.", "Réglages de trafic incorrects : table 1 à 63, service 0 à 63, portée, écart, répétitions, fournisseur.", "Impostazioni traffico errate: tabella 1-63, servizio 0-63, ambito, intervallo, ripetizioni, fornitore.", "交通情報の設定が不正です：テーブル 1～63、サービス 0～63、範囲、間隔、回数、事業者名。", "交通信息设置有误：位置表 1–63、服务 0–63、范围、间隔、次数、提供方。", "Definições de trânsito erradas: tabela 1 a 63, serviço 0 a 63, âmbito, intervalo, repetições, fornecedor."],
  tmc_message_invalid: ["A traffic message is wrong, or there are more than 16.", "Algún mensaje de tráfico está mal, o hay más de 16.", "Eine Verkehrsmeldung ist falsch oder es sind mehr als 16.", "Un message de trafic est incorrect, ou il y en a plus de 16.", "Un messaggio sul traffico è errato, o sono più di 16.", "交通情報メッセージが不正か、16 件を超えています。", "某条交通信息有误，或超过 16 条。", "Há uma mensagem de trânsito errada, ou são mais de 16."],
  ews_invalid: ["Warning settings are wrong: channel, time limit (0 to 1440) or warning groups.", "Ajustes de alerta incorrectos: canal, duración máxima (0 a 1440) o grupos de aviso.", "Warneinstellungen falsch: Kanal, Höchstdauer (0–1440) oder Warngruppen.", "Réglages d’alerte incorrects : canal, durée maximale (0 à 1440) ou groupes d’alerte.", "Impostazioni di allerta errate: canale, durata massima (0-1440) o gruppi di avviso.", "警報設定が不正です：チャンネル、最長時間 (0～1440)、警報グループ。", "预警设置有误：频道、最长时间 (0–1440) 或预警组。", "Definições de alerta erradas: canal, duração máxima (0 a 1440) ou grupos de aviso."],
  logTitle: ["Emergency warning log", "Registro de alertas de emergencia", "Protokoll der Notfallwarnungen", "Journal des alertes d’urgence", "Registro delle allerte di emergenza", "緊急警報ログ", "紧急预警记录", "Registo de alertas de emergência"],
  logEmpty: ["No alarm or test has been recorded.", "No se ha registrado ninguna alerta ni prueba.", "Kein Alarm oder Test aufgezeichnet.", "Aucune alerte ni test enregistré.", "Nessun allarme o prova registrato.", "警報やテストの記録はありません。", "没有警报或测试记录。", "Nenhum alarme ou teste registado."],
  logNone: ["This server does not offer warnings: update NEXUSWAVE-SERVER.", "Este servidor no ofrece alertas: actualiza NEXUSWAVE-SERVER.", "Dieser Server bietet keine Warnungen: NEXUSWAVE-SERVER aktualisieren.", "Ce serveur n’offre pas les alertes : mettez à jour NEXUSWAVE-SERVER.", "Questo server non offre le allerte: aggiornare NEXUSWAVE-SERVER.", "このサーバーは警報に対応していません。NEXUSWAVE-SERVER を更新してください。", "此服务器不支持预警：请更新 NEXUSWAVE-SERVER。", "Este servidor não tem alertas: atualize o NEXUSWAVE-SERVER."],
  kind: ["Kind", "Tipo", "Art", "Type", "Tipo", "種類", "类型", "Tipo"],
  alarm: ["Alarm", "Alerta", "Alarm", "Alerte", "Allarme", "警報", "警报", "Alarme"],
  test: ["Test", "Prueba", "Test", "Test", "Prova", "テスト", "测试", "Teste"],
  start: ["Start", "Inicio", "Beginn", "Début", "Inizio", "開始", "开始", "Início"],
  finish: ["End", "Fin", "Ende", "Fin", "Fine", "終了", "结束", "Fim"],
  howEnded: ["How it ended", "Cómo terminó", "Wie beendet", "Fin par", "Come è terminato", "終了理由", "结束方式", "Como terminou"],
  ended: ["ended by a person", "apagada por una persona", "von einer Person beendet", "arrêtée par une personne", "terminata da una persona", "手動で終了", "人工结束", "terminado por uma pessoa"],
  expired: ["time limit reached", "cumplió su duración máxima", "Höchstdauer erreicht", "durée maximale atteinte", "durata massima raggiunta", "時間切れ", "达到最长时间", "atingiu a duração máxima"],
  refused: ["refused by the node", "rechazada por el nodo", "vom Knoten abgelehnt", "refusée par le nœud", "rifiutata dal nodo", "ノードが拒否", "节点拒绝", "recusado pelo nó"],
  replaced: ["replaced by the other kind", "sustituida por el otro tipo", "durch die andere Art ersetzt", "remplacée par l’autre type", "sostituita dall’altro tipo", "別の種類に置換", "被另一类型取代", "substituído pelo outro tipo"],
  ongoing: ["On", "Activa", "Aktiv", "Active", "Attivo", "実行中", "进行中", "Ativo"],
  simulated: ["Simulated", "Simulado", "Simuliert", "Simulé", "Simulato", "シミュレーション", "模拟", "Simulado"],
  node: ["Node", "Nodo", "Knoten", "Nœud", "Nodo", "ノード", "节点", "Nó"],
  atNode: ["the node itself", "el propio nodo", "der Knoten selbst", "le nœud lui-même", "il nodo stesso", "ノード自体", "节点本身", "o próprio nó"],
} satisfies Record<string, Row>;

export type AlertTextKey = keyof typeof T;
export const ALERT_TEXT_KEYS = Object.keys(T) as AlertTextKey[];
export const alertText = (language: Language) => (key: AlertTextKey): string => T[key][ORDER.indexOf(language)] ?? T[key][0];
export const alertTexts = (language: Language): Record<string, string> => Object.fromEntries(ALERT_TEXT_KEYS.map((key) => [key, alertText(language)(key)]));

const FAILURES: Record<string, AlertTextKey> = {
  warning_on: "blocked", tmc_disabled: "tmcDisabled", ews_disabled: "ewsDisabled", tmc_invalid: "invalid", tmc_message_invalid: "invalid", ews_invalid: "invalid",
};

/** The text of what the server said about traffic messages or warnings; null when it is something else. */
export function alertFailure(failure: unknown, language: Language): string | null {
  const key = failure instanceof ApiError ? FAILURES[failure.code] : undefined;
  return key === undefined ? null : alertText(language)(key);
}
