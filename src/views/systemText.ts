// NEXUSWAVE-STUDIO - texts of the system and help panels in the eight languages, and the sentence of each answer.
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.

import { ApiError } from "../api/client";
import type { Language } from "../locales/index";

const english = {
  system: "System",
  show: "Show",
  hide: "Hide",
  token: "Administrator token",
  use: "Use",
  forget: "Forget",
  refresh: "Refresh",
  version: "Server version",
  uptime: "Running for",
  memory: "Memory free",
  disk: "Disk free (data folder)",
  temperature: "Temperature",
  storage: "Data folder",
  mqtt: "MQTT",
  updates: "Updates",
  logs: "Server log",
  showLogs: "Show the log",
  saveLogs: "Download the log",
  diagnostics: "Download diagnostics",
  diagnosticsNote: "The file has no tokens, passwords, account names or network addresses. It does name the nodes: read it before sending it.",
  restart: "Restart the server",
  restartAsk: "Restart the server now? Sessions are closed and the nodes are not heard for a moment.",
  restarting: "The server is restarting. Wait a few seconds.",
  restartOff: "Restarting is switched off on the server.",
  unauthorized: "The server does not accept that token.",
  forbidden: "Your role does not allow this.",
  noAdmin: "The server has no administrator: this panel is closed.",
  wait: "Too many attempts: wait a moment.",
  noServer: "The server does not answer.",
  failed: "The operation failed.",
  help: "Help and about",
  studioVersion: "Studio version",
  license: "Licence",
  author: "Author",
  untested: "This software has not been validated on real equipment.",
};

export type SystemTexts = typeof english;

const spanish: SystemTexts = {
  system: "Sistema", show: "Mostrar", hide: "Ocultar", token: "Token de administrador", use: "Usar", forget: "Olvidar", refresh: "Actualizar datos",
  version: "Versión del servidor", uptime: "En marcha desde hace", memory: "Memoria libre", disk: "Disco libre (carpeta de datos)", temperature: "Temperatura",
  storage: "Carpeta de datos", mqtt: "MQTT", updates: "Actualizaciones", logs: "Registro del servidor", showLogs: "Ver el registro", saveLogs: "Descargar el registro",
  diagnostics: "Descargar diagnóstico", diagnosticsNote: "El archivo no lleva tokens, contraseñas, nombres de cuenta ni direcciones de red. Sí nombra los nodos: léelo antes de enviarlo.",
  restart: "Reiniciar el servidor", restartAsk: "¿Reiniciar el servidor ahora? Se cierran las sesiones y los nodos dejan de oírse un momento.",
  restarting: "El servidor se está reiniciando. Espera unos segundos.", restartOff: "El reinicio está desactivado en el servidor.",
  unauthorized: "El servidor no acepta ese token.", forbidden: "Tu rol no permite esto.", noAdmin: "El servidor no tiene administrador: este panel está cerrado.",
  wait: "Demasiados intentos: espera un momento.", noServer: "El servidor no responde.", failed: "La operación ha fallado.",
  help: "Ayuda y acerca de",
  studioVersion: "Versión de Studio", license: "Licencia", author: "Autor", untested: "Este software no se ha validado en equipos reales.",
};

const german: SystemTexts = {
  system: "System", show: "Anzeigen", hide: "Ausblenden", token: "Administrator-Token", use: "Verwenden", forget: "Vergessen", refresh: "Neu laden",
  version: "Serverversion", uptime: "Läuft seit", memory: "Freier Speicher", disk: "Freier Plattenplatz (Datenordner)", temperature: "Temperatur",
  storage: "Datenordner", mqtt: "MQTT", updates: "Aktualisierungen", logs: "Serverprotokoll", showLogs: "Protokoll anzeigen", saveLogs: "Protokoll herunterladen",
  diagnostics: "Diagnose herunterladen", diagnosticsNote: "Die Datei enthält keine Tokens, Passwörter, Kontonamen oder Netzwerkadressen. Sie nennt die Knoten: vor dem Versenden lesen.",
  restart: "Server neu starten", restartAsk: "Den Server jetzt neu starten? Sitzungen werden beendet und die Knoten sind kurz nicht zu hören.",
  restarting: "Der Server startet neu. Bitte einige Sekunden warten.", restartOff: "Der Neustart ist auf dem Server ausgeschaltet.",
  unauthorized: "Der Server akzeptiert dieses Token nicht.", forbidden: "Ihre Rolle erlaubt das nicht.", noAdmin: "Der Server hat keinen Administrator: dieser Bereich ist geschlossen.",
  wait: "Zu viele Versuche: bitte kurz warten.", noServer: "Der Server antwortet nicht.", failed: "Der Vorgang ist fehlgeschlagen.",
  help: "Hilfe und Info",
  studioVersion: "Studio-Version", license: "Lizenz", author: "Autor", untested: "Diese Software wurde nicht an echten Geräten validiert.",
};

const french: SystemTexts = {
  system: "Système", show: "Afficher", hide: "Masquer", token: "Jeton administrateur", use: "Utiliser", forget: "Oublier", refresh: "Actualiser",
  version: "Version du serveur", uptime: "En marche depuis", memory: "Mémoire libre", disk: "Disque libre (dossier de données)", temperature: "Température",
  storage: "Dossier de données", mqtt: "MQTT", updates: "Mises à jour", logs: "Journal du serveur", showLogs: "Afficher le journal", saveLogs: "Télécharger le journal",
  diagnostics: "Télécharger le diagnostic", diagnosticsNote: "Le fichier ne contient ni jetons, ni mots de passe, ni noms de compte, ni adresses réseau. Il nomme les nœuds : lisez-le avant de l'envoyer.",
  restart: "Redémarrer le serveur", restartAsk: "Redémarrer le serveur maintenant ? Les sessions sont fermées et les nœuds ne sont plus entendus un instant.",
  restarting: "Le serveur redémarre. Attendez quelques secondes.", restartOff: "Le redémarrage est désactivé sur le serveur.",
  unauthorized: "Le serveur n'accepte pas ce jeton.", forbidden: "Votre rôle ne le permet pas.", noAdmin: "Le serveur n'a pas d'administrateur : ce panneau est fermé.",
  wait: "Trop de tentatives : attendez un instant.", noServer: "Le serveur ne répond pas.", failed: "L'opération a échoué.",
  help: "Aide et à propos",
  studioVersion: "Version de Studio", license: "Licence", author: "Auteur", untested: "Ce logiciel n'a pas été validé sur du matériel réel.",
};

const italian: SystemTexts = {
  system: "Sistema", show: "Mostra", hide: "Nascondi", token: "Token amministratore", use: "Usa", forget: "Dimentica", refresh: "Ricarica",
  version: "Versione del server", uptime: "Attivo da", memory: "Memoria libera", disk: "Disco libero (cartella dati)", temperature: "Temperatura",
  storage: "Cartella dati", mqtt: "MQTT", updates: "Aggiornamenti", logs: "Registro del server", showLogs: "Mostra il registro", saveLogs: "Scarica il registro",
  diagnostics: "Scarica la diagnostica", diagnosticsNote: "Il file non contiene token, password, nomi di account né indirizzi di rete. Nomina i nodi: leggilo prima di inviarlo.",
  restart: "Riavvia il server", restartAsk: "Riavviare il server adesso? Le sessioni vengono chiuse e i nodi non si sentono per un momento.",
  restarting: "Il server si sta riavviando. Attendi qualche secondo.", restartOff: "Il riavvio è disattivato sul server.",
  unauthorized: "Il server non accetta quel token.", forbidden: "Il tuo ruolo non lo permette.", noAdmin: "Il server non ha un amministratore: questo pannello è chiuso.",
  wait: "Troppi tentativi: attendi un momento.", noServer: "Il server non risponde.", failed: "L'operazione non è riuscita.",
  help: "Aiuto e informazioni",
  studioVersion: "Versione di Studio", license: "Licenza", author: "Autore", untested: "Questo software non è stato validato su apparecchi reali.",
};

const japanese: SystemTexts = {
  system: "システム", show: "表示", hide: "隠す", token: "管理者トークン", use: "使用", forget: "破棄", refresh: "再読み込み",
  version: "サーバーのバージョン", uptime: "稼働時間", memory: "空きメモリ", disk: "空きディスク（データフォルダー）", temperature: "温度",
  storage: "データフォルダー", mqtt: "MQTT", updates: "更新", logs: "サーバーのログ", showLogs: "ログを表示", saveLogs: "ログをダウンロード",
  diagnostics: "診断ファイルをダウンロード", diagnosticsNote: "ファイルにはトークン、パスワード、アカウント名、ネットワークアドレスは含まれません。ノード名は含まれるため、送る前に確認してください。",
  restart: "サーバーを再起動", restartAsk: "サーバーを今すぐ再起動しますか。セッションは終了し、ノードは一時的に受信されません。",
  restarting: "サーバーを再起動しています。数秒お待ちください。", restartOff: "サーバーで再起動は無効になっています。",
  unauthorized: "サーバーはそのトークンを受け付けません。", forbidden: "あなたの権限では実行できません。", noAdmin: "サーバーに管理者がいないため、このパネルは閉じています。",
  wait: "試行回数が多すぎます。少しお待ちください。", noServer: "サーバーが応答しません。", failed: "操作に失敗しました。",
  help: "ヘルプと情報",
  studioVersion: "Studio のバージョン", license: "ライセンス", author: "作者", untested: "このソフトウェアは実機で検証されていません。",
};

const chinese: SystemTexts = {
  system: "系统", show: "显示", hide: "隐藏", token: "管理员令牌", use: "使用", forget: "忘记", refresh: "刷新",
  version: "服务器版本", uptime: "已运行", memory: "可用内存", disk: "可用磁盘（数据文件夹）", temperature: "温度",
  storage: "数据文件夹", mqtt: "MQTT", updates: "更新", logs: "服务器日志", showLogs: "查看日志", saveLogs: "下载日志",
  diagnostics: "下载诊断文件", diagnosticsNote: "该文件不含令牌、密码、账户名或网络地址，但会列出节点名称：发送前请先查看。",
  restart: "重启服务器", restartAsk: "现在重启服务器吗？会话将结束，节点会暂时收不到。",
  restarting: "服务器正在重启，请稍候几秒。", restartOff: "服务器上已关闭重启功能。",
  unauthorized: "服务器不接受该令牌。", forbidden: "你的角色无权执行此操作。", noAdmin: "服务器没有管理员：此面板已关闭。",
  wait: "尝试次数过多，请稍候。", noServer: "服务器没有响应。", failed: "操作失败。",
  help: "帮助与关于",
  studioVersion: "Studio 版本", license: "许可证", author: "作者", untested: "本软件尚未在真实设备上验证。",
};

const portuguese: SystemTexts = {
  system: "Sistema", show: "Mostrar", hide: "Ocultar", token: "Token de administrador", use: "Usar", forget: "Esquecer", refresh: "Atualizar dados",
  version: "Versão do servidor", uptime: "Em funcionamento há", memory: "Memória livre", disk: "Disco livre (pasta de dados)", temperature: "Temperatura",
  storage: "Pasta de dados", mqtt: "MQTT", updates: "Atualizações", logs: "Registo do servidor", showLogs: "Ver o registo", saveLogs: "Descarregar o registo",
  diagnostics: "Descarregar diagnóstico", diagnosticsNote: "O ficheiro não tem tokens, palavras-passe, nomes de conta nem endereços de rede. Indica os nós: leia-o antes de o enviar.",
  restart: "Reiniciar o servidor", restartAsk: "Reiniciar o servidor agora? As sessões terminam e os nós deixam de se ouvir por um momento.",
  restarting: "O servidor está a reiniciar. Aguarde alguns segundos.", restartOff: "O reinício está desligado no servidor.",
  unauthorized: "O servidor não aceita esse token.", forbidden: "A sua função não permite isto.", noAdmin: "O servidor não tem administrador: este painel está fechado.",
  wait: "Demasiadas tentativas: aguarde um momento.", noServer: "O servidor não responde.", failed: "A operação falhou.",
  help: "Ajuda e acerca de",
  studioVersion: "Versão do Studio", license: "Licença", author: "Autor", untested: "Este software não foi validado em equipamento real.",
};

export const SYSTEM_TEXTS: Record<Language, SystemTexts> = {
  en: english, es: spanish, de: german, fr: french, it: italian, ja: japanese, zh: chinese, pt: portuguese,
};

const CODES: Record<string, keyof SystemTexts> = {
  unauthorized: "unauthorized",
  forbidden: "forbidden",
  too_many_attempts: "wait",
  too_soon: "restarting",
  admin_disabled: "noAdmin",
  restart_off: "restartOff",
};

export const systemFailure = (failure: unknown): keyof SystemTexts =>
  failure instanceof ApiError ? (CODES[failure.code] ?? "failed") : "noServer";

/** 90061 seconds is "1d 1h 1m". */
export function duration(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const days = Math.floor(whole / 86_400);
  const hours = Math.floor((whole % 86_400) / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  return `${days > 0 ? `${days}d ` : ""}${days > 0 || hours > 0 ? `${hours}h ` : ""}${minutes}m`;
}

export const megabytes = (bytes: number): string => `${Math.round(bytes / 1_048_576)} MB`;
