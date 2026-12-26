// NEXUSWAVE-STUDIO - help of each section of the console (de).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import type { HelpText } from "./types";

const help: HelpText = {
  panel: "Hilfe zu diesem Abschnitt",
  search: "In der Hilfe suchen",
  none: "Kein Hilfethema enthält alle diese Wörter.",
  start: "Die Konsole benutzen",
  topics: {
    start: [
      "Studio ist die Webkonsole eines NEXUSWAVE-Servers: Sie zeigt, was der Server weiß, und sendet ihm Ihre Befehle. HF wird nie eingeschaltet: Es gibt keinen Befehl, um einen Sender zu starten.",
      "Oben ändern „{t.language}“ und „{theme.theme}“ die Sprache und die Farben. Beides merkt sich dieser Browser.",
      "Fragt der Server, wer liest, melden Sie sich unter „{acc.accounts}“ an oder öffnen Sie „{t.haveReadToken}“ und geben Sie das Lese-Token ein. Sitzung und Token bleiben nur, solange diese Seite offen ist: nach dem Neuladen erneut eingeben. Ohne HTTPS werden sie unverschlüsselt übertragen.",
      "Knoten, Audiokette, Alarme, Ketten und Automatik werden alle {refresh} Sekunden neu abgefragt.",
      "Solange in der Ecke Simulierte Daten steht, wurden die Werte nicht an echten Geräten gemessen. Diese Software wurde nicht an echten Geräten validiert.",
    ],
    history: [
      "Die Messwerte, die der Server von jedem Knoten über die Zeit gespeichert hat, ein Diagramm je Messwert: Telemetrie (MPX, Quelle, Verarbeitung) und der Zustand seiner Audiokette. Knoten und Zeitraum wählen. Es wird nur angezeigt.",
      "Die Linie ist der Mittelwert, das schattierte Band reicht vom niedrigsten bis zum höchsten Wert jedes Schritts. Eine Lücke bedeutet, dass nichts ankam. Auf ein Diagramm zeigen, um einen Zeitpunkt abzulesen.",
      "Wie lange Messwerte bleiben, legt der Server fest; ein Knoten sendet sie nur, wenn er dafür eingestellt ist. \"{history.csv}\" speichert die angezeigten Punkte.",
    ],
    glance: [
      "Die wichtigen Messwerte aller Bereiche an einer Stelle: Knoten, aktive Alarme, Pegel, Taktabweichung, verlorene Pakete, Spitzenbegrenzer und RDS jedes Knotens der Kette, der benutzte Zweig sowie Quelle und Profil der Automatik.",
      "Ein Strich bedeutet, dass nichts diesen Wert gemeldet hat.",
    ],
    nodes: [
      "Listet jeden Knoten, den der Server meldet, mit „{t.online}“ oder „{t.offline}“.",
      "„{t.noNodes}“ heißt, der Server antwortet, aber noch kein Knoten hat ihm etwas gesendet. „{t.noServer}“ heißt, die Konsole erreicht den Server nicht.",
    ],
    alarms: [
      "Jeder aktive Alarm zeigt Titel, was zu tun ist, Schweregrad, Knoten und seit wann. Trägt der Alarm einen Messwert, wird auch der gezeigt, ebenso wer ihn bestätigt hat.",
      "„{t.acknowledge}“ wird angemeldeten Bedienern, Technikern und Administratoren angeboten. Es hält fest, dass der Alarm gesehen wurde; er wird dadurch nicht aufgehoben.",
      "„{t.alarmHistory}“ listet die letzten 20 Ereignisse: ausgelöst, bestätigt und aufgehoben, von wem, und wie lange der Alarm aktiv war.",
      "„Sprache der Alarmmeldungen auf anderen Bildschirmen“ legt fest, in welcher Sprache der Server sie für Bildschirme und Apps schreibt, die keine wählen. „Wie die Knoten sie schreiben“ ist der Auslieferungszustand. Diese Konsole fragt immer ihre eigene Sprache an.",
    ],
    chain: [
      "Je Knoten der Audiokette: Pegel in dBFS, Taktabweichung in ppm, empfangene, verlorene und vertauschte RTP-Pakete, Spitzenbegrenzer sowie RDS PI und PS.",
      "Der Spitzenbegrenzer steht auf „{t.limiterActive}“, wenn er Spitzen verringert, auf „{t.limiterIdle}“, wenn er eingeschaltet ist, aber nicht gebraucht wird, oder auf „{t.limiterOff}“.",
      "Dieser Abschnitt zeigt nur an. Hier wird nichts eingestellt.",
      "Die Pegelanzeigen zeigen Spitze und Effektivwert des Eingangs sowie Hub, Pilotton und RDS des Multiplexsignals, wenn der Knoten sie meldet: grüne, gelbe und rote Bereiche und gehaltene Spitze. Ein Knoten ohne Messwerte sagt das.",
    ],
    network: [
      "Die Netzwerkwerte der Knoten, die Ton aus dem Netz wiedergeben: die Abweichung von der gemeinsamen Wiedergabezeit und bei zwei Pfaden, welcher Pakete bringt, welche jedem fehlen und die Differenz. Ein fehlender Wert gilt nicht.",
      "\"{net.alarm}\" erzeugt eine Warnung in den Alarmen, solange ein Pfad stumm ist. Der Ton läuft über den anderen weiter.",
    ],
    redundancy: [
      "Zeigt, welcher Zweig gewählt ist, Haupt oder Reserve, ob die Wahl automatisch oder von Hand ist, die letzte Umschaltung und den Zustand jedes Zweigs mit Gründen.",
      "Angemeldete Bediener, Techniker und Administratoren haben „{ops.useMain}“ und „{ops.useBackup}“. „{ops.release}“ erscheint, solange ein Zweig von Hand gewählt ist, „{ops.unlock}“, solange die Kette gesperrt ist.",
      "Sperren: „{ops.lockFlapping}“; „{ops.lockSplit}“.",
      "„{ops.history}“ listet die letzten 20 Ereignisse. All das wählt nur einen Zweig; HF wird nie eingeschaltet.",
    ],
    orders: [
      "Als Bediener, Techniker oder Administrator anmelden, um Befehle zu sehen und zu geben.",
      "Wählen Sie Knoten und Befehl. „{ops.identify}“ braucht keine Bestätigung. „{ops.restart}“ (nur Techniker oder Administrator) und „{ops.stop}“ brauchen das angekreuzte Bestätigungsfeld vor „{ops.send}“.",
      "„{ops.latest}“ listet die letzten 20 Befehle, wer sie gesendet hat und wie sie endeten: {ops.sent}, {ops.acknowledged}, {ops.done}, {ops.rejected}, {ops.failed} oder {ops.timedOut}. Ein gesendeter Befehl ist erst erledigt, wenn der Knoten antwortet.",
      "Das Starten eines Senders wird nicht angeboten. Hat der Server keinen MQTT-Broker, wird nichts gesendet.",
    ],
    automation: [
      "Zeigt die jetzt gewählte Quelle und das Profil, den Grund (Standard, Zeitplan, Stille-Reserve oder von Hand) und die Uhrzeit, die der Zeitplan verwendet. Es wählt nur Quelle und Profil; HF wird nie eingeschaltet. Ist die Automatik auf dem Server aus, meldet der Abschnitt „{auto.off}“",
      "Angemeldete Bediener, Techniker und Administratoren können von Hand wählen: Quelle, Profil und „{auto.select}“. Geben Sie Minuten an oder lassen Sie das Feld leer, damit die Wahl bis „{auto.release}“ bleibt.",
      "„{auto.calendar}“ zeigt, was an jedem Wochentag und an einzelnen Daten geplant ist.",
      "Techniker und Administratoren haben „{auto.edit}“: Zeitzone, Quellen, Profile, was läuft, wenn nichts geplant ist, wöchentliche oder datierte Einträge. „{auto.save}“ sendet ihn an den Server, der ihn prüft. Hat inzwischen jemand anderes den Zeitplan geändert, abbrechen und neu bearbeiten.",
      "„{auto.history}“ listet die letzten 20 Änderungen.",
      "Die Umschaltung bei Stille steht auf der Seite „{air.title}“.",
    ],
    silence: [
      "Zeigt, was auf Sendung ist (Quelle, Profil und Grund) und ob die Umschaltung bei Stille an ist. Sie ist aus, bis ein Techniker oder Administrator sie einschaltet. Sie wählt nur eine Quelle; HF wird nie eingeschaltet.",
      "Ist sie an und bleibt die Quelle des Zeitplans die angegebene Zeit unter dem Pegel, wird die Reservequelle gewählt; nach ebenso langem Ton geht es zurück. Eine von Hand gewählte Quelle bleibt. „{auto.save}“ sendet die Einstellungen an den Server.",
      "Dafür ist die Automatik des Servers nötig. Heute kommen ihre Pegel nur aus der Simulation.",
    ],
    emission: [
      "Eine Zeile je Abschnitt mit derselben Quelle, demselben Profil und Grund: Beginn, Ende, Dauer und bei Wahl von Hand, wer gewählt hat. Zeitraum wählen; „{air.csv}“ speichert die gezeigten Zeilen.",
      "„{air.interrupted}“ heißt, der Server stand während des Abschnitts: Sein Ende ist der letzte Schreibzeitpunkt. Simulierte Abschnitte sind kein Nachweis einer echten Sendung.",
    ],
    silences: [
      "Eine Zeile je von einem Knoten gemeldeter Stille: Knoten, Beginn, Ende und Dauer, neueste zuerst. „{air.csv}“ speichert sie.",
      "„{quiet.record}“ ist ab Werk ein; Techniker oder Administrator können es ausschalten. „{air.interrupted}“ heißt: das Ende ist nur der letzte bekannte Zeitpunkt.",
    ],
    warnings: [
      "Jeder vom Server gesendete Alarm und Test: Art, Knoten, Beginn, Ende, wer und wie beendet. Das Protokoll sagt, was der Server gesendet und der Knoten abgelehnt hat, nicht was auf Sendung ist.",
      "Auch eine am Knoten gestartete Warnung (an seinem Bedienfeld oder durch ein anderes Programm) wird aufgeführt, mit „der Knoten selbst“ als Urheber; sie endet, wenn der Knoten seinen Alarm zurücknimmt.",
    ],
    retention: [
      "Wie lange der Server die unter „{history.title}“ gezeigten Messwerte behält. Ab Werk 24 Stunden. Techniker und Administratoren können das ändern, bis zu dem, was in den freien Speicherplatz und den Arbeitsspeicher des Servers passt.",
      "Eine kürzere Zeit löscht nach Rückfrage die älteren Messwerte. 0 schaltet den Verlauf ab.",
    ],
    transmitter: [
      "Den Knoten eines Senders wählen, um seine Meldungen zu sehen: Ausgangsleistung, Sollwert, sein Maximum, Frequenz, Verriegelung, Stummschaltung und Störung. Die Werte eines simulierten Knotens erfindet er selbst: nichts wird gemessen.",
      "Zum Ausprobieren an der seriellen Schnittstelle des Knotens: set power_control 1, set max_power_w 300, reboot, sim normal, mqtt readings 2000. Das Maximum des Knotens hat Vorrang (300 ist nur ein Beispiel).",
      "Techniker oder Administrator senden mit „{tx.send}“ eine Leistung und sehen darunter die Antwort des Knotens. Störung, offene Verriegelung oder Stummschaltung halten die Leistung bei 0 W. Hier wird keine HF eingeschaltet; nur mit simuliertem Knoten erprobt.",
    ],
    power: [
      "Die Leistung, die ein Sender im Wochenverlauf haben soll, je Knoten. Er ist aus, bis „{power.on}“ angehakt und gespeichert ist, und keine Leistung geht über „{power.max}“. Das Profil legt nur fest, was angezeigt wird.",
      "Ist „{tx.sendOn}“ aus (ab Werk), erreicht nichts den Knoten; „{tx.muteOn}“ hält ihn bei 0 W. Störung, Verriegelung und Stummschaltung gehen dem Zeitplan vor, der Grund wird angezeigt. Nur Administrator oder Techniker können speichern. HF wird nie eingeschaltet. Ein Knoten, der 3 Minuten lang nichts meldet, hält nichts mehr zurück, und der Zeitplan läuft von selbst weiter. Eine Leistung über dem Maximum des Knotens wird darauf begrenzt, mit einem Hinweis.",
    ],
    rds: [
      "Das Profil (Einfach, Mittel, Fortgeschritten, Vollständig, RDS2) legt fest, was angezeigt wird, und wird für jede Person in diesem Browser gemerkt. Ab Fortgeschritten führt der Server die Live-Texte eines Knotens: Namen und RadioTexte im Wechsel, Datenquellen, Zeitplan und zeitgesteuerte Meldungen, jeweils mit Schalter, alles aus, bis Sie es einschalten. RDS2 zeigt, was Vollständig zeigt, und den ausgeschalteten RDS2-Teil; eingeschaltet wird nichts.",
      "Der Editor arbeitet in diesem Browser und braucht zum Bearbeiten keine Anmeldung. „{rds.open}“ liest eine .rds-Datei, „{rds.save}“ lädt die Einstellungen als station-PI.rds herunter.",
      "Er enthält den PI-Code (vier Hexadezimalziffern), den Programmnamen (bis 8 Zeichen, fest oder laufend), RadioText (bis 64), Programmtyp, Verkehrs- und weitere Kennzeichen, alternative Frequenzen, Uhrzeit und bis zu 8 weitere Netze (EON).",
      "Der Sprachcode wird aus der Liste von ETSI TS 101 756 gewählt, mit Suche nach Name oder Code.",
      "Name der Programmart, erweiterter Länder- und Sprachcode, langer Programmname, RadioText Plus (Titel und Interpret) und eine Gruppenfolge sind freiwillig. Die Vorschau zeichnet die Eingaben; sie ist keine Anzeige eines Empfängers.",
      "Probleme stehen unter den Feldern; Speichern und Senden bleiben gesperrt, bis sie behoben sind. Sind die Einstellungen richtig, listet der Editor die Namen, die ein Empfänger erhält.",
      "Zum Senden an einen Knoten als Bediener, Techniker oder Administrator anmelden, den RDS-Knoten wählen (die Liste enthält alle Knoten, nicht nur RDS-Knoten), die Bestätigung ankreuzen und „{rds.sendRds}“ drücken. Die Antwort des Knotens erscheint unter „{ops.orders}“. Das Senden an einen echten Knoten wurde nicht erprobt.",
      "Programmtyp 31 ist der Notfallalarm: Empfänger reagieren darauf.",
      "Das vollständige Profil ergänzt den UECP-Eingang, freie Gruppen und offene Datenanwendungen; das fortgeschrittene den Zeitplan des Knotens und den Eingang „Jetzt läuft“. Alles ist aus, bis Sie es einschalten.",
      "Die Eingänge UECP und „Jetzt läuft“ haben kein Passwort: Geben Sie die eine erlaubte Adresse an oder lassen Sie die Ports in einem vertrauenswürdigen Netz. Solange einer aktiv ist, bleibt in jedem Profil eine Warnung sichtbar.",
      "Verkehrsmeldungen (TMC) und Notfallwarnungen (EWS) stehen im vollständigen Profil. Beide sind ab Werk aus, in diesen Einstellungen (\"{warn.tmcOn}\", \"{warn.ewsOn}\") und im Server (\"{warn.allowTmc}\", \"{warn.allowEws}\", nur durch einen Administrator änderbar). Nichts davon wurde mit einem Empfänger geprüft.",
      "Einen Test oder Alarm startet ein Administrator oder Techniker: Knoten wählen, \"{warn.confirm}\" ankreuzen und \"{warn.startTest}\" oder \"{warn.startAlarm}\" drücken. Solange er läuft, steht auf jeder Seite ein roter Hinweis mit \"{warn.end}\". Er endet nach 30 Minuten von selbst, sofern die Höchstdauer nichts anderes sagt (0: unbegrenzt), und so lange gehen keine anderen Einstellungen an diesen Knoten. Bediener können ihn nur starten, wenn \"{warn.allowOperator}\" im Server eingeschaltet ist; das ändert ein Administrator, ab Werk ist es aus.",
    ],
    accounts: [
      "Melden Sie sich mit Name und Passwort an, bei eingeschaltetem zweitem Faktor zusätzlich mit einem Code oder Wiederherstellungscode. Für Konten braucht der Server einen Datenordner.",
      "Das erste Konto wird mit dem Administrator-Token des Servers angelegt und muss ein Administrator sein.",
      "Rollen: Beobachter lesen nur; Bediener bestätigen außerdem Alarme und geben Befehle, außer dem Neustart eines Knotens; Techniker dürfen auch Knoten neu starten und den Zeitplan bearbeiten; Administratoren verwalten außerdem die Konten.",
      "Sie können Ihr Passwort ändern (12 Zeichen oder mehr) und den zweiten Faktor mit dem QR-Code einschalten. Die Wiederherstellungscodes werden nur einmal gezeigt: speichern Sie sie. Neue Codes ersetzen die alten.",
      "Administratoren legen Konten an und entfernen sie, ändern Rollen und Passwörter, setzen einen zweiten Faktor zurück und laden eine durch eine Passphrase geschützte Sicherung herunter oder spielen sie ein. Zum Wiederherstellen ist restore einzutippen; danach sind alle abgemeldet.",
      "Das Prüfprotokoll, für Administratoren und Techniker, zeigt die letzten 100 Einträge. Ohne Datenordner geht es beim Neustart des Servers verloren.",
      "Jedes Passwort- und Token-Feld hat ein Auge, das die Eingabe zeigt.",
    ],
    updates: [
      "Für angemeldete Administratoren und Techniker oder mit dem Administrator-Token. Der Server lehnt ab, was Ihre Rolle nicht erlaubt, und Aktualisierungen können dort abgeschaltet sein.",
      "Für Server und Studio wird die installierte Version angezeigt. Verwenden Sie „{t.upCheck}“ oder „{t.upFromFile}“ mit dem Paket (.tgz) und seiner Signaturdatei (.sig.json).",
      "Nur signierte Pakete werden angenommen. Von hier aus wird nichts installiert, bis Sie den Programmnamen eintippen und „{t.upInstall}“ drücken. Läuft die neue Version nicht richtig, läuft wieder die vorige; „{t.upGoBack}“ kehrt von Hand zu ihr zurück.",
      "Zwischen zwei Installationen fünf Minuten warten. Nach einer Studio-Aktualisierung die Seite neu laden. Eine simulierte Maschine sagt das: dort wird nichts Echtes geändert.",
      "Unter den Programmen stehen die Debian-Pakete der Maschine: suchen, die Liste lesen und system eingeben, um genau diese Liste zu aktualisieren. Kein Paket wird entfernt, die Debian-Ausgabe wechselt nie und nichts startet von selbst neu. Ausgeschaltet, solange die Maschine es nicht erlaubt.",
      "Firmware eines Knotens, für Administratoren: ein signiertes Abbild hochladen, dann Knoten, Adresse, SHA-256 und Zertifikat (PEM) seines Panels und das Panel-Passwort angeben und den Knotennamen eingeben. Nichts davon wird gespeichert. Auf dem Server aus, bis es eingeschaltet wird.",
    ],
    pairing: [
      "Zwei Schalter, ab Werk aus, die nur ein Administrator ändert: \"{pair.pairing}\" und \"{pair.discovery}\". Keiner gibt jemandem Zugriff: Die Person meldet sich weiterhin an.",
      "\"{pair.make}\" zeigt einen QR-Code, der einmal und fünf Minuten lang gilt. Er enthält die Adresse, den Fingerabdruck des Zertifikats und einen Einmalcode; kein Kennwort und kein Token. In der App auf dem Anmeldebildschirm das Scannen wählen.",
      "Solange die Suche an ist, kann die App die Server im lokalen Netz auflisten. Eine Antwort im Netz beweist nicht, wer sie gesendet hat: Vergleichen Sie vor der Nutzung den Fingerabdruck in der App mit \"{pair.fingerprint}\" hier.",
    ],
    notices: [
      "Die geplanten Berichte des Überwachungsdienstes können per E-Mail und Telegram ankommen. Nur ein Administrator richtet die Kanäle ein; beide sind ab Werk aus.",
      "Passwort und Bot-Token werden hier eingegeben und nie wieder angezeigt. Wenn sich Mailserver, Port, Schutz oder Benutzer ändern, das Passwort erneut eingeben.",
      "\"{note.test}\" sendet eine kurze Nachricht mit den gespeicherten Einstellungen.",
    ],
    system: [
      "Für angemeldete Administratoren und Techniker oder mit dem Administrator-Token.",
      "Zeigt Serverversion, Laufzeit, freien Speicher und Plattenplatz, Temperatur, Datenordner, MQTT und Aktualisierungen. Die Werte erneuern sich nicht selbst: „{sys.refresh}“ verwenden.",
      "„{sys.showLogs}“ zeigt die letzten 500 Zeilen des Serverprotokolls, die Sie herunterladen können. „{sys.diagnostics}“ speichert eine Datei ohne Tokens, Passwörter, Kontonamen und Netzwerkadressen; die Knoten werden genannt.",
      "„{sys.restart}“ erscheint nur, wenn der Server es erlaubt, und fragt vorher nach. Sitzungen werden beendet.",
    ],
    help: [
      "Jeder Abschnitt hat seine „{ui.panel}“. Dieser Bereich sammelt alle.",
      "Zum Suchen ein oder mehrere Wörter eingeben: angezeigt werden die Themen, die alle enthalten. Groß- und Kleinschreibung und Akzente spielen keine Rolle.",
      "Die Hilfe beschreibt diese Studio-Version. Was ein Bedienelement tut, hängt auch von Version und Einstellungen des Servers ab.",
    ],
  },
};
export default help;
