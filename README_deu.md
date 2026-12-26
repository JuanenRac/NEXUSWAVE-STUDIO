<!-- =============================================================================
NEXUSWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/NEXUSWAVE_BANNER.svg" alt="NEXUSWAVE-STUDIO banner" width="100%">
</p>

# NEXUSWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <b>Deutsch</b> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

### Webkonsole von NEXUSWAVE

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**Stand:** Version 0.1.0. Bisher gibt es die ersten Teile der Audiokette, optionale Konten und standardmäßig ausgeschaltete Aktualisierungen, nur mit automatischen Tests und in der Simulation erprobt; die übrigen unten genannten Funktionen sind geplant. Auf echter Hardware wurde nichts erprobt.

| | |
|---|---|
| Tests | 152 (`node --test`) |

## Überblick

NEXUSWAVE ist eine modulare Plattform aus Knoten, Teilsystemen und Werkzeugen, um analogen UKW-Rundfunk zu erzeugen, zu verarbeiten, zu verteilen, zu überwachen und zu steuern. Sie arbeitet mit MPX im Basisband; sie erzeugt und verstärkt kein HF-Signal.

Die Browserkonsole zur Verwaltung eines oder mehrerer Knoten über den Server. Die Knoten bleiben eigenständig. Heute zeigt sie den Serverzustand und die Knotenliste. Außerdem gibt es eine Ansicht der Audiokette, die in einem in einer Einstellungsdatei festgelegten Intervall vom Server gelesen wird (standardmäßig fünf Sekunden, nie unter einer Sekunde); vom Server simulierte Werte sind als simuliert gekennzeichnet, und die API-Fehler tragen den HTTP-Status und den Servercode. Geöffnet wurde sie bisher nur in einem Browser ohne Fenster, für die Bilder unten. Verlangt der Server ein Lese-Token, fragt Studio danach und hält es nur im Speicher der Seite. Es gibt ein Kontenfeld (Anmeldung mit optionalem zweitem Faktor und je nach Rolle Konten verwalten, das Protokoll lesen und eine verschlüsselte Sicherung speichern oder zurückspielen) und ein Aktualisierungsfeld für den Administrator; dafür müssen die Aktualisierungen im Server eingeschaltet sein, wo sie standardmäßig aus sind. Farbthemen werden in der Kopfzeile gewählt. Konten- und Aktualisierungsfeld wurden nicht im Browser gegen den Server erprobt, und von den Themen wurde nur das Markenthema gesehen. Ein RDS-Editor prüft die Einstellungen eines Senders und speichert sie in einer Datei; ein angemeldeter Bediener, Techniker oder Administrator kann sie auch über den Server an einen RDS-Knoten senden. Das Senden wurde nicht mit einem echten Knoten erprobt. Der Editor kennt auch den Namen der Programmart, Länder- und Sprachcode, den langen Programmnamen, RadioText Plus und eine Gruppenfolge und zeichnet eine Vorschau der Eingaben. Es zeigt die aktiven Alarme und ihren Verlauf, mit Titel und Handlungshinweis in den acht Sprachen, und lässt berechtigte Rollen sie quittieren. Diese Ansicht wurde noch in keinem Browser gesehen. Ein Verlaufsbereich zeichnet die Messwerte, die der Server je Knoten speichert, über 15 Minuten bis 30 Tage, mit Kennzeichnung simulierter Werte und CSV-Download; nur mit erfundenen und simulierten Werten erprobt. Es gibt einen Leistungszeitplan in einem Senderbereich, einen RDS-Editor mit fünf Profilen von Basis bis Vollständig sowie RDS2 und ab Fortgeschritten die laufenden Texte eines Knotens, eine Sendeseite mit dem Wechsel auf eine Reservequelle bei Stille (aus, bis man ihn einschaltet) und dem Sendeprotokoll mit CSV-Download sowie die Einstellung, wie lange der Server den Verlauf speichert. All das arbeitet nur mit der Simulation und braucht einen NEXUSWAVE-SERVER mit diesen Routen. Der Senderbereich zeigt außerdem, was der Knoten eines Senders meldet, sendet von Hand einen Leistungssollwert und sagt, was die Leistung auf null hält, und der Sendebereich führt ein Stilleprotokoll mit CSV-Download; mit erfundenen Knotennachrichten erprobt, nicht mit einem Knoten. Der Bereich System koppelt ein Telefon per QR-Code und schaltet die Suche nach dem Server im lokalen Netzwerk, beides ab Werk ausgeschaltet und von einem Administrator zu ändern. Der Bereich Sender warnt außerdem, wenn eine Leistung auf das Maximum des Knotens begrenzt wurde, und zeigt bei einem Knoten mit veraltetem Bericht die Leistung nicht mehr als zurückgehalten an. Nur automatische Tests; nicht mit einem Telefon erprobt. Sein RDS-Editor bietet außerdem im Profil Komplett Verkehrsmeldungen (TMC) und Notfallwarnungen (EWS), ab Werk ausgeschaltet: die Schalter des Servers, einen Test oder Alarm mit Bestätigung, einen Hinweis in allen Bereichen, solange er läuft, seine Höchstdauer und das Warnprotokoll. Mit keinem Empfänger geprüft. Ein Administrator kann Operatoren erlauben, einen Notfallalarm oder Test aus der Konsole zu starten (ab Werk aus). Die Seite für Aktualisierungen kann außerdem die Debian-Pakete der Maschine aktualisieren und signierte Firmware an einen Knoten senden; beides ist aus, bis man es einschaltet, und nur in der Simulation erprobt.

## Bildschirmfotos

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="Konsole mit Menü nach Bereichen und den Messwerten auf einen Blick, dunkle Darstellung (Voreinstellung). Simulierte Daten: die simulierte Kette des Servers und Heartbeats von NEXUSWAVE-TEST." width="80%">
</p>

<p align="center"><em>Konsole mit Menü nach Bereichen und den Messwerten auf einen Blick, dunkle Darstellung (Voreinstellung). Simulierte Daten: die simulierte Kette des Servers und Heartbeats von NEXUSWAVE-TEST.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="Derselbe Bildschirm in heller Darstellung, in der Kopfzeile gewählt, mit simulierten Daten." width="80%">
</p>

<p align="center"><em>Derselbe Bildschirm in heller Darstellung, in der Kopfzeile gewählt, mit simulierten Daten.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="In Telefonbreite, mit simulierten Daten." width="40%">
</p>

<p align="center"><em>In Telefonbreite, mit simulierten Daten.</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Der Anmeldebildschirm eines Servers, der fragt, wer liest." width="70%">
</p>

<p align="center"><em>Der Anmeldebildschirm eines Servers, der fragt, wer liest.</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="Der Bereich Audiokette: jeder Knoten und die Haupt- und Ersatzkette, simuliert." width="70%">
</p>

<p align="center"><em>Der Bereich Audiokette: jeder Knoten und die Haupt- und Ersatzkette, simuliert.</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="Der Bereich Automatik mit simulierten Pegeln. Er wählt nur eine Quelle und ein Profil." width="70%">
</p>

<p align="center"><em>Der Bereich Automatik mit simulierten Pegeln. Er wählt nur eine Quelle und ein Profil.</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="Befehle an Knoten, in einer eigenen Gruppe am Ende des Menüs. Ein Sender lässt sich nicht einschalten." width="70%">
</p>

<p align="center"><em>Befehle an Knoten, in einer eigenen Gruppe am Ende des Menüs. Ein Sender lässt sich nicht einschalten.</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="Der RDS-Editor mit erfundenen Einstellungen und der Vorschau ihres Inhalts. Es ist eine Zeichnung der Eingaben, keine Anzeige eines Empfängers; nichts wird gesendet." width="70%">
</p>

<p align="center"><em>Der RDS-Editor mit erfundenen Einstellungen und der Vorschau ihres Inhalts. Es ist eine Zeichnung der Eingaben, keine Anzeige eines Empfängers; nichts wird gesendet.</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="Der Verlauf der Messwerte eines Knotens aus der simulierten Audiokette des Servers: alle Werte sind simuliert." width="70%">
</p>

<p align="center"><em>Der Verlauf der Messwerte eines Knotens aus der simulierten Audiokette des Servers: alle Werte sind simuliert.</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="Ausstrahlung: Zustand der Quellen, Stille- und Warnprotokoll, mit simulierten Daten." width="70%">
</p>

<p align="center"><em>Ausstrahlung: Zustand der Quellen, Stille- und Warnprotokoll, mit simulierten Daten.</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="Der Senderbereich und sein Leistungszeitplan. Die Knoten sind simuliert; nichts wird gesendet." width="70%">
</p>

<p align="center"><em>Der Senderbereich und sein Leistungszeitplan. Die Knoten sind simuliert; nichts wird gesendet.</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="System: Aufbewahrung, Kopplung eines Telefons und Server, mit ab Werk ausgeschalteten Schaltern." width="70%">
</p>

<p align="center"><em>System: Aufbewahrung, Kopplung eines Telefons und Server, mit ab Werk ausgeschalteten Schaltern.</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="Hilfe und Info: Versionen und Links." width="70%">
</p>

<p align="center"><em>Hilfe und Info: Versionen und Links.</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="Konten, Sicherung und Protokoll, angemeldet als für die Aufnahme angelegter Administrator. Die Uhrzeiten sind abgedeckt." width="70%">
</p>

<p align="center"><em>Konten, Sicherung und Protokoll, angemeldet als für die Aufnahme angelegter Administrator. Die Uhrzeiten sind abgedeckt.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Einschalten des zweiten Faktors. QR-Code und Geheimnis sind abgedeckt." width="70%">
</p>

<p align="center"><em>Einschalten des zweiten Faktors. QR-Code und Geheimnis sind abgedeckt.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Wiederherstellungscodes, nur einmal angezeigt (hier abgedeckt)." width="70%">
</p>

<p align="center"><em>Wiederherstellungscodes, nur einmal angezeigt (hier abgedeckt).</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="Aktualisierungen mit dem Simulator des Servers: eine für den Versuch erfundene Version, geprüft und wartend." width="70%">
</p>

<p align="center"><em>Aktualisierungen mit dem Simulator des Servers: eine für den Versuch erfundene Version, geprüft und wartend.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="Das helle Markendesign, mit simulierten Daten." width="70%">
</p>

<p align="center"><em>Das helle Markendesign, mit simulierten Daten.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="Das Design Forest, mit simulierten Daten." width="70%">
</p>

<p align="center"><em>Das Design Forest, mit simulierten Daten.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Das dunkle Design mit hohem Kontrast, mit simulierten Daten." width="70%">
</p>

<p align="center"><em>Das dunkle Design mit hohem Kontrast, mit simulierten Daten.</em></p>

## Projektstatus

🟢 Fertig und geprüft · 🟡 Funktioniert mit bekannten Grenzen · 🟠 Teilweise oder ungeprüft · 🔴 Nicht vorhanden

| Bereich | Stand | Bedeutung |
|---|---|---|
| Software | 🟠 | Teilweise geschrieben: Zustand der Audiokette, Alarme, Lese-Token, Konten und Aktualisierungen sind geschrieben und nur mit Tests und in der Simulation erprobt; andere geplante Funktionen fehlen. |
| Tests | 🟠 | Automatische Tests mit synthetischen Daten und Ersatzobjekten; keine echten Geräte, kein echter Broker und kein Browser. |
| Hardware | 🔴 | Nichts lief auf echter Hardware. |
| Dokumentation | 🟠 | Acht README und erste Notizen; wächst mit dem Code. |

## Geplanter Umfang

- Übersicht der Knoten und ihres Zustands
- Konfiguration und Befehle mit Bestätigung
- Acht Sprachen und Farbthemen: hell, dunkel und hoher Kontrast

## Architektur

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - Architektur" width="100%">
</p>

Hauptbestandteile: Overview, Node list, API client.

## Aufbau des Repositorys

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - Aufbau des Repositorys" width="100%">
</p>

## Erste Schritte

Repository klonen, dann Prüfung und Tests ausführen (Python 3.11 oder neuer; die übrigen Werkzeuge hängen von der Sprache des Repositorys ab):

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## Grundregeln

- Nichts hier ist auf echter Hardware validiert; Ergebnisse stammen aus Dokumenten, Tests oder Simulatoren.
- Kritische Schutzfunktionen sind physisch oder in einer unabhängigen Steuerung; keine Rolle und kein Befehl setzt sie außer Kraft, und jeder Knoten bleibt eigenständig.
- Am Prüfstand mit Kunstlast oder ohne HF-Stufe arbeiten und die Gesetze des Landes einhalten.

## Verwandte Repositorys

**NEXUSWAVE** besteht aus unabhängigen Repositorys. Jedes hat seine eigene Version, eigene Tests und ein eigenes README; das ist die ganze Familie:

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - Dokumentation, Marke und README-Generator von NEXUSWAVE
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - Gemeinsame Verträge, Modelle und Schemata von NEXUSWAVE
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - Versionierter HTTP-, WebSocket- und MQTT-Vertrag von NEXUSWAVE
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - Client-Bibliotheken der NEXUSWAVE-API
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - Simulatoren, Konformitätsvektoren und Prüfstände von NEXUSWAVE
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - Wiederverwendbare DSP-Algorithmen sowie MPX- und RDS-Engine
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - Gemeinsame Embedded-Software der NEXUSWAVE-Knoten
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - IP-Audio zu Stereo-MPX und RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - Knoten für die RDS-Erzeugung
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - Knoten für Audioverarbeitung und Quellenredundanz
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - Monitor und Analysator für Audio, MPX und RDS
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - Telemetrie, Alarme und autorisierte Steuerung von Sendern
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - API-Server von NEXUSWAVE
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - Transport, Erkennung und sichere Kommunikation
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - Telemetrie- und Alarmdienst des Servers
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - Gemeinsame Web-Komponenten und Designregeln
* **NEXUSWAVE-STUDIO** (dieses Repository) - Webkonsole von NEXUSWAVE
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - Lokaler Touchscreen zur Bedienung
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - Elektronik, Mechanik und analoge MPX-Kette
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - Werkzeuge für Test, Diagnose und Wartung
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - Installiert und aktualisiert NEXUSWAVE auf einem Rechner
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Fernbedienung und Überwachung auf Android
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - Fernbedienung und Überwachung auf dem iPhone
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - Zustand und Alarme auf einer Wear-OS-Uhr

## 👤 Autor

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## Lizenz

GPL-3.0-or-later. Siehe [LICENSE](LICENSE). Lizenzen von Drittcode vor der Wiederverwendung prüfen.
