// NEXUSWAVE-STUDIO - help of each section of the console (en).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
// A name between braces, such as {ops.useMain}, is replaced by the text the console shows on that control.
import type { HelpText } from "./types";

const help: HelpText = {
  panel: "Help for this section",
  search: "Search the help",
  none: "No help topic has all those words.",
  start: "Using the console",
  topics: {
    start: [
      "Studio is the web console of a NEXUSWAVE server: it shows what the server knows and sends it what you order. It never switches RF on: it has no order to start a transmitter.",
      "At the top, \"{t.language}\" and \"{theme.theme}\" change the language and the colours. Both are remembered in this browser.",
      "If the server asks who is reading, sign in under \"{acc.accounts}\", or open \"{t.haveReadToken}\" and type the read token. A session or a token is kept only while this page is open: after a reload, give it again. Without HTTPS it travels unencrypted.",
      "Nodes, audio chain, alarms, chains and automation are asked for again every {refresh} seconds.",
      "While the corner says Simulated data, the values were not measured on real equipment. This software has not been validated on real equipment.",
    ],
    history: [
      "The readings the server has kept of each node over time, one chart per reading: telemetry (MPX, source, processing) and the status of its audio chain. Choose the node and the time range. It only shows.",
      "The line is the mean and the shaded band goes from the lowest to the highest reading of each step. A hole means that nothing arrived. Point at a chart to read one moment.",
      "The server says how long it keeps readings; a node sends them only when it is set to. \"{history.csv}\" saves the points shown.",
    ],
    glance: [
      "The readings that matter, from every section, in one place: nodes, active alarms, the level, clock drift, lost packets, peak limiter and RDS of each node of the chain, the leg in use and the automation source and profile.",
      "A dash means that nothing has reported that value.",
    ],
    nodes: [
      "Lists each node the server reports, with \"{t.online}\" or \"{t.offline}\".",
      "\"{t.noNodes}\" means the server answers but no node has sent anything to it. \"{t.noServer}\" means the console cannot reach the server.",
    ],
    alarms: [
      "Each active alarm shows its title, what to do, how serious it is, the node and since when. If the alarm carries a reading, that is shown too, and who acknowledged it.",
      "\"{t.acknowledge}\" is offered to a signed in operator, technician or administrator. It records that the alarm was seen; it does not clear it.",
      "\"{t.alarmHistory}\" lists the last 20 events: raised, acknowledged and cleared, by whom, and for how long the alarm was active.",
      "\"Language of the alarm messages on other screens\" sets the language the server writes them in for screens and apps that do not choose one. \"As the nodes write them\" is how it leaves the factory. This console always asks for its own language.",
    ],
    chain: [
      "For each node of the audio chain: level in dBFS, clock drift in ppm, RTP packets received, lost and reordered, peak limiter and RDS PI and PS.",
      "The peak limiter is \"{t.limiterActive}\" when it is reducing peaks, \"{t.limiterIdle}\" when it is on but not needed, or \"{t.limiterOff}\".",
      "This section only shows. Nothing is set here.",
      "The level meters show peak and RMS of the input, and deviation, pilot and RDS of the composite, when the node reports them: green, amber and red zones and a held peak. A node without readings says so.",
    ],
    network: [
      "The network readings of the nodes that play audio from the network: the error against the common playout time and, with two paths, which one brings packets, the packets each one missed and the difference between them. A missing figure does not apply.",
      "\"{net.alarm}\" raises a warning in the alarms while a path is silent. The audio goes on by the other one.",
    ],
    redundancy: [
      "Shows which leg is selected, main or backup, whether the choice is automatic or by hand, the last switch and the health of each leg with its reasons.",
      "A signed in operator, technician or administrator has \"{ops.useMain}\" and \"{ops.useBackup}\". \"{ops.release}\" appears while a leg is chosen by hand, and \"{ops.unlock}\" while the chain is locked.",
      "Locks: \"{ops.lockFlapping}\"; \"{ops.lockSplit}\".",
      "\"{ops.history}\" lists the last 20 events. All this only selects a leg; it never switches RF on.",
    ],
    orders: [
      "Sign in as an operator, technician or administrator to see the orders and give them.",
      "Choose a node and an order. \"{ops.identify}\" needs no confirmation. \"{ops.restart}\" (technician or administrator only) and \"{ops.stop}\" need the confirmation box ticked before \"{ops.send}\".",
      "\"{ops.latest}\" lists the last 20 orders with who sent them and how they ended: {ops.sent}, {ops.acknowledged}, {ops.done}, {ops.rejected}, {ops.failed} or {ops.timedOut}. An order that was sent is not yet done until the node answers.",
      "Starting a transmitter is not offered. If the server has no MQTT broker, nothing is sent.",
    ],
    automation: [
      "Shows the source and the profile selected now, why (default, schedule, silence fallback or chosen by hand) and the time the schedule uses. It only selects a source and a profile; it never switches RF on. If the server has automation off, the section says \"{auto.off}\"",
      "A signed in operator, technician or administrator can choose by hand: source, profile and \"{auto.select}\". Give a number of minutes, or leave it empty to keep the choice until \"{auto.release}\".",
      "\"{auto.calendar}\" shows what is scheduled on each day of the week and on single dates.",
      "A technician or administrator has \"{auto.edit}\": time zone, sources, profiles, what plays when nothing is scheduled, weekly or dated entries. \"{auto.save}\" sends it to the server, which checks it. If somebody else changed the schedule meanwhile, cancel and edit again.",
      "\"{auto.history}\" lists the last 20 changes.",
      "The silence switch is on the \"{air.title}\" page.",
    ],
    silence: [
      "Shows what is on air (source, profile and why) and whether the silence switch is on. It is off until a technician or administrator switches it on. It only selects a source; it never switches RF on.",
      "With the switch on, when the source of the schedule stays below the level for the time given, the reserve source is selected, and it goes back after that much sound again. A source chosen by hand is not overruled. \"{auto.save}\" sends the settings to the server.",
      "It needs the automation of the server. Today its levels come from the simulation only.",
    ],
    emission: [
      "One line for each period with the same source, profile and reason: start, end, duration and, for a choice by hand, who made it. Choose the time range; \"{air.csv}\" saves the lines shown.",
      "\"{air.interrupted}\" means the server stopped during the period: its end is the last time it was written. Simulated periods are no record of a real broadcast.",
    ],
    silences: [
      "One line for each silence a node reports: node, start, end and duration, newest first. \"{air.csv}\" saves them.",
      "\"{quiet.record}\" is on from the factory; a technician or administrator can switch it off. \"{air.interrupted}\" means the end is only the last time it was known.",
    ],
    warnings: [
      "Every alarm and test the server sent: kind, node, start, end, who, and how it ended. The log says what the server sent and what the node refused, not what is on air.",
      "A warning started at the node (its panel or another program) is listed too, with \"the node itself\" as who started it; it ends when the node clears its alarm.",
    ],
    retention: [
      "How long the server keeps the readings shown under \"{history.title}\". It starts at 24 hours. A technician or administrator can change it, up to what fits in the free disk space and the memory of the server.",
      "A shorter time deletes the older readings, after asking. 0 switches the history off.",
    ],
    transmitter: [
      "Choose the node of a transmitter to see what it reports: output power, setpoint, its maximum, frequency, interlock, mute and fault. The values of a simulated node are made up by it: nothing is measured.",
      "To try it, on the serial port of the node: set power_control 1, set max_power_w 300, reboot, sim normal, mqtt readings 2000. The maximum of the node wins over anything asked (300 is only an example).",
      "A technician or administrator sends a power with \"{tx.send}\" and sees the answer of the node below. A fault, an open interlock or mute hold the power at 0 W. Nothing here switches RF on; it has only been tried with a simulated node.",
    ],
    power: [
      "The power a transmitter should have along the week, set by node. It is off until \"{power.on}\" is checked and saved, and no power goes over \"{power.max}\". The profile only chooses what is shown.",
      "With \"{tx.sendOn}\" off (factory) nothing reaches the node, and \"{tx.muteOn}\" holds it at 0 W. A fault, the interlock and mute come before the timetable and the reason is shown. Only an administrator or a technician can save. It never switches RF on. A node that sends no report for 3 minutes holds nothing any more and the timetable resumes by itself. A power above the maximum of the node is limited to it, with a warning.",
    ],
    rds: [
      "The profile (Basic, Intermediate, Advanced, Complete, RDS2) chooses what is shown and is remembered for each person in this browser. From Advanced, the live texts of a node are kept by the server: names and RadioTexts in turn, data sources, a timetable and messages by the clock, each with its switch, all off until you turn them on. RDS2 shows what Complete does and the RDS2 part, which is off; it switches nothing on.",
      "The editor works in this browser and needs no sign in to edit. \"{rds.open}\" reads a .rds file and \"{rds.save}\" downloads the settings as station-PI.rds.",
      "It holds the PI code (four hexadecimal digits), the programme name (up to 8 characters, fixed or scrolling), RadioText (up to 64), programme type, traffic and other marks, alternative frequencies, clock time and up to 8 other networks (EON).",
      "The language code is chosen from the list of ETSI TS 101 756, searched by name or code.",
      "Programme type name, extended country and language codes, long programme name, RadioText Plus (title and artist) and a sequence of groups are optional. The preview draws what was typed; it is not a reading of a receiver.",
      "Problems are listed below the fields, and saving and sending stay disabled until they are solved. When the settings are right, the editor lists the names a receiver is sent.",
      "To send them to a node, sign in as an operator, technician or administrator, choose the RDS node (the list has every node, not only RDS ones), tick the confirmation and press \"{rds.sendRds}\". The answer of the node appears under \"{ops.orders}\". Sending to a real node has not been tried.",
      "Programme type 31 is the emergency alarm: receivers act on it.",
      "The complete profile adds the UECP input, free groups and open data applications; the advanced one adds the timetable the node follows and the \"now playing\" input. Everything is off until you switch it on.",
      "The UECP and \"now playing\" inputs have no password: give the one allowed address or keep their ports inside a trusted network. A warning stays on screen while one of them is on, with any profile.",
      "Traffic messages (TMC) and emergency warnings (EWS) are in the complete profile. Both are off from the factory, in these settings (\"{warn.tmcOn}\", \"{warn.ewsOn}\") and in the server (\"{warn.allowTmc}\", \"{warn.allowEws}\", which only an administrator changes). Nothing of them has been checked against a receiver.",
      "A test or an alarm is started by an administrator or a technician: choose the node, tick \"{warn.confirm}\" and press \"{warn.startTest}\" or \"{warn.startAlarm}\". A red notice stays on every screen while it is on, with \"{warn.end}\". It ends by itself after 30 minutes unless the time limit says otherwise (0: no limit), and no other settings go to that node while it lasts. Operators can start one only while \"{warn.allowOperator}\" is on in the server; an administrator changes it and it is off from the factory.",
    ],
    accounts: [
      "Sign in with your name and password, and with a code or a recovery code if you have the second factor on. The server needs a data folder to have accounts.",
      "The first account is made with the administrator token of the server, and must be an administrator.",
      "Roles: an observer only reads; an operator also acknowledges alarms and gives orders, except restarting a node; a technician can also restart nodes and edit the schedule; an administrator also manages the accounts.",
      "You can change your password (12 characters or more) and turn the second factor on with the QR code. The recovery codes are shown only once: save them. You can make new ones, which replace the old ones.",
      "An administrator adds and removes accounts, changes roles and passwords, resets a second factor, and downloads or restores a backup protected by a passphrase. Restoring asks you to type restore, and signs everybody out.",
      "The audit log, for an administrator or technician, shows the last 100 entries. Without a data folder it is lost when the server restarts.",
      "Every password and token field has an eye that shows what you type.",
    ],
    updates: [
      "For a signed in administrator or technician, or with the administrator token. The server refuses what your role does not allow, and updating may be switched off on it.",
      "For the server and Studio it shows the installed version. Use \"{t.upCheck}\", or \"{t.upFromFile}\" with the package (.tgz) and its signature file (.sig.json).",
      "Only signed packages are accepted. From here nothing is installed until you type the program name and press \"{t.upInstall}\". If the new version is not well, the previous one runs again; \"{t.upGoBack}\" returns to it by hand.",
      "Wait five minutes between installations. After updating Studio, reload the page. A simulated machine says so: nothing real is changed there.",
      "Under the programs, the Debian packages of the machine: look, read the list, then type system to upgrade exactly that list. No package is removed, the release of Debian never changes and nothing restarts by itself. It is switched off unless the machine allows it.",
      "Firmware of a node, for an administrator: upload a signed image, then give the node, its address, the SHA-256 and the certificate (PEM) of its panel and its panel password, and type the node name. Nothing of that is kept. It is off on the server until switched on.",
    ],
    pairing: [
      "Two switches, off from the factory, changed only by an administrator: \"{pair.pairing}\" and \"{pair.discovery}\". Neither gives anyone access: the person still signs in.",
      "\"{pair.make}\" shows a QR that works once, for five minutes. It holds the address, the certificate fingerprint and a one-use code; no password and no token. In the app, choose to scan the code on the sign-in screen.",
      "While discovery is on the app can list the servers of the local network. An answer on a network proves nothing about who sent it: compare the fingerprint shown in the app with \"{pair.fingerprint}\" here before using it.",
    ],
    notices: [
      "The scheduled reports of the monitoring service can reach e-mail and Telegram. Only an administrator sets the channels up, and both are off from the factory.",
      "The password and the bot token are written here and never shown again. When the mail server, port, protection or user changes, write the password again.",
      "\"{note.test}\" sends a short message with the saved settings.",
    ],
    system: [
      "For a signed in administrator or technician, or with the administrator token.",
      "Shows server version, running time, free memory and disk, temperature, data folder, MQTT and updates. These do not refresh by themselves: use \"{sys.refresh}\".",
      "\"{sys.showLogs}\" shows the last 500 lines of the server log, which you can download. \"{sys.diagnostics}\" saves a file with no tokens, passwords, account names or network addresses; it does name the nodes.",
      "\"{sys.restart}\" appears only if the server allows it, and asks first. Sessions are closed.",
    ],
    help: [
      "Every section has its own \"{ui.panel}\". This panel gathers them all.",
      "Type one or more words to search: the topics that have all of them are shown. Capitals and accents do not matter.",
      "The help describes this version of Studio. What a control does also depends on the version and settings of the server.",
    ],
  },
};
export default help;
