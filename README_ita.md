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
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <b>Italiano</b> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

### Console web di NEXUSWAVE

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**A che punto è:** versione 0.1.0. Finora ci sono i primi pezzi della catena audio, account facoltativi e aggiornamenti disattivati per impostazione predefinita, provati solo con test automatici e in simulazione; le altre funzioni qui sotto sono previste. Nulla è stato provato su hardware reale.

| | |
|---|---|
| Test | 152 (`node --test`) |

## Panoramica

NEXUSWAVE è una piattaforma modulare di nodi, sottosistemi e strumenti per generare, elaborare, distribuire, sorvegliare e controllare la radiodiffusione FM analogica. Lavora con MPX in banda base; non genera né amplifica RF.

La console nel browser per gestire uno o più nodi tramite il server. I nodi restano autonomi. Oggi mostra lo stato del server e l'elenco dei nodi. Ha anche una vista della catena audio, letta dal server a un intervallo stabilito in un file di impostazioni (cinque secondi per impostazione predefinita, mai meno di uno), con i valori simulati dal server indicati come simulati; i suoi errori API riportano lo stato HTTP e il codice del server. È stata aperta solo in un browser senza finestra, per le immagini qui sotto. Con un server che richiede un token di lettura, lo chiede alla persona e lo tiene solo nella memoria della pagina. Ha un pannello degli account (accesso con secondo fattore facoltativo e, secondo il ruolo, gestione degli account, lettura del registro di audit, salvataggio o ripristino di un backup cifrato) e un pannello degli aggiornamenti per l'amministratore, che richiede gli aggiornamenti attivati nel server, dove sono disattivati per impostazione predefinita. I temi colore si scelgono nell'intestazione. I pannelli di account e aggiornamenti non sono stati provati in un browser con il server, e dei temi è stato visto solo quello del marchio. Un editor RDS controlla le impostazioni di un'emittente e le salva in un file; un operatore, tecnico o amministratore connesso può anche inviarle a un nodo RDS tramite il server. L'invio non è stato provato con un nodo reale. L'editor accetta anche il nome del tipo di programma, i codici paese e lingua, il nome lungo, RadioText Plus e una sequenza di gruppi, e disegna un'anteprima di quanto scritto. Mostra gli allarmi attivi e la loro cronologia, con titolo e azione di ciascuno nelle otto lingue, e consente ai ruoli autorizzati di riconoscerli. Questo pannello non è stato visto in un browser. Un'area Storico traccia le letture che il server conserva di ogni nodo, da 15 minuti a 30 giorni, con i valori simulati contrassegnati e il download CSV; provata solo con letture inventate e simulate. Ha un orario di potenza in un'area Trasmettitore, un editor RDS con cinque profili, da Base a Completo e RDS2, e dal profilo Avanzato i testi in diretta di un nodo, una pagina di emissione con il passaggio a una sorgente di riserva in caso di silenzio (spento finché non viene attivato) e il registro di emissione con download CSV, e l'impostazione di per quanto il server conserva lo storico. Tutto funziona solo sulla simulazione e richiede un NEXUSWAVE-SERVER con quelle rotte. L'area Trasmettitore mostra anche ciò che riporta il nodo di un trasmettitore, invia a mano un valore di potenza e dice che cosa tiene la potenza a zero, e l'area Emissione tiene un registro dei silenzi con download CSV; provato con messaggi di nodo inventati, non con un nodo. La sua area Sistema abbina un telefono tramite QR e attiva il rilevamento del server sulla rete locale, entrambi disattivati di fabbrica e modificati da un amministratore. L'area Trasmettitore avvisa inoltre quando una potenza è stata limitata al massimo del nodo, e non mostra più la potenza come trattenuta per un nodo il cui rapporto è vecchio. Solo test automatici; non provato con un telefono. Il suo editor RDS ha inoltre, nel profilo Completo, i messaggi sul traffico (TMC) e gli avvisi di emergenza (EWS), disattivati di fabbrica: gli interruttori del server, una prova o un allarme che chiede conferma, un avviso in tutte le aree finché è attivo, la durata massima e il registro degli avvisi. Non verificato con alcun ricevitore. Un amministratore può consentire agli operatori di avviare un allarme o una prova di emergenza dalla console (spento di fabbrica). La pagina degli aggiornamenti può anche aggiornare i pacchetti Debian della macchina e inviare firmware firmato a un nodo, entrambe spente finché non si attivano e provate solo in simulazione.

## Schermate

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="Console con il menu per aree e le letture a colpo d'occhio, tema scuro (predefinito). Dati simulati: la catena simulata del server e gli heartbeat di NEXUSWAVE-TEST." width="80%">
</p>

<p align="center"><em>Console con il menu per aree e le letture a colpo d'occhio, tema scuro (predefinito). Dati simulati: la catena simulata del server e gli heartbeat di NEXUSWAVE-TEST.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="La stessa schermata in tema chiaro, scelto nell'intestazione, con dati simulati." width="80%">
</p>

<p align="center"><em>La stessa schermata in tema chiaro, scelto nell'intestazione, con dati simulati.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="Alla larghezza di un telefono, con dati simulati." width="40%">
</p>

<p align="center"><em>Alla larghezza di un telefono, con dati simulati.</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="La schermata di accesso di un server che chiede chi sta leggendo." width="70%">
</p>

<p align="center"><em>La schermata di accesso di un server che chiede chi sta leggendo.</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="L'area della catena audio: ogni nodo e la catena principale e di riserva, simulate." width="70%">
</p>

<p align="center"><em>L'area della catena audio: ogni nodo e la catena principale e di riserva, simulate.</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="L'area dell'automazione, con livelli simulati. Sceglie solo una sorgente e un profilo." width="70%">
</p>

<p align="center"><em>L'area dell'automazione, con livelli simulati. Sceglie solo una sorgente e un profilo.</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="Gli ordini ai nodi, in un gruppo a parte in fondo al menu. L'avvio di un trasmettitore non è offerto." width="70%">
</p>

<p align="center"><em>Gli ordini ai nodi, in un gruppo a parte in fondo al menu. L'avvio di un trasmettitore non è offerto.</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="L'editor RDS con impostazioni inventate e l'anteprima di ciò che dicono. È un disegno di quanto scritto, non la lettura di un ricevitore; non viene inviato nulla." width="70%">
</p>

<p align="center"><em>L'editor RDS con impostazioni inventate e l'anteprima di ciò che dicono. È un disegno di quanto scritto, non la lettura di un ricevitore; non viene inviato nulla.</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="Lo storico delle letture di un nodo, dalla catena audio simulata del server: tutti i valori sono simulati." width="70%">
</p>

<p align="center"><em>Lo storico delle letture di un nodo, dalla catena audio simulata del server: tutti i valori sono simulati.</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="Emissione: lo stato delle sorgenti, il registro dei silenzi e quello degli avvisi, con dati simulati." width="70%">
</p>

<p align="center"><em>Emissione: lo stato delle sorgenti, il registro dei silenzi e quello degli avvisi, con dati simulati.</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="L'area del trasmettitore e il suo orario di potenza. I nodi sono simulati; nulla viene trasmesso." width="70%">
</p>

<p align="center"><em>L'area del trasmettitore e il suo orario di potenza. I nodi sono simulati; nulla viene trasmesso.</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="Sistema: conservazione, associazione di un telefono e server, con gli interruttori spenti di fabbrica." width="70%">
</p>

<p align="center"><em>Sistema: conservazione, associazione di un telefono e server, con gli interruttori spenti di fabbrica.</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="Aiuto e informazioni: versioni e collegamenti." width="70%">
</p>

<p align="center"><em>Aiuto e informazioni: versioni e collegamenti.</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="Account, backup e registro, con un amministratore creato per la cattura. Gli orari del registro sono coperti." width="70%">
</p>

<p align="center"><em>Account, backup e registro, con un amministratore creato per la cattura. Gli orari del registro sono coperti.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Attivazione del secondo fattore. Codice QR e segreto sono coperti." width="70%">
</p>

<p align="center"><em>Attivazione del secondo fattore. Codice QR e segreto sono coperti.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Codici di recupero, mostrati una sola volta (qui coperti)." width="70%">
</p>

<p align="center"><em>Codici di recupero, mostrati una sola volta (qui coperti).</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="Aggiornamenti con il simulatore del server: una versione inventata per la prova, verificata e in attesa." width="70%">
</p>

<p align="center"><em>Aggiornamenti con il simulatore del server: una versione inventata per la prova, verificata e in attesa.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="Il tema chiaro del marchio, con dati simulati." width="70%">
</p>

<p align="center"><em>Il tema chiaro del marchio, con dati simulati.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="Il tema Forest, con dati simulati." width="70%">
</p>

<p align="center"><em>Il tema Forest, con dati simulati.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Il tema scuro ad alto contrasto, con dati simulati." width="70%">
</p>

<p align="center"><em>Il tema scuro ad alto contrasto, con dati simulati.</em></p>

## Stato del progetto

🟢 Fatto e verificato · 🟡 Funziona con limiti noti · 🟠 Parziale o non verificato · 🔴 Non fatto

| Area | Stato | Cosa significa |
|---|---|---|
| Software | 🟠 | Scritto in parte: lo stato della catena audio, gli allarmi, il token di lettura, gli account e gli aggiornamenti sono scritti e provati solo con test e in simulazione; altre funzioni previste non sono scritte. |
| Test | 🟠 | Test automatici con dati sintetici e sostituti; nessun apparecchio reale, nessun broker reale e nessun browser. |
| Hardware | 🔴 | Nulla è stato eseguito su hardware reale. |
| Documentazione | 🟠 | Otto README e prime note; crescerà con il codice. |

## Ambito previsto

- Panoramica dei nodi e del loro stato
- Configurazione e comandi con conferma
- Otto lingue e temi colore, chiari, scuri e ad alto contrasto

## Architettura

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - Architettura" width="100%">
</p>

Parti principali: Overview, Node list, API client.

## Struttura del repository

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - Struttura del repository" width="100%">
</p>

## Per iniziare

Clona il repository ed esegui il controllo e i test (Python 3.11 o superiore; gli altri strumenti dipendono dal linguaggio del repository):

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## Regole di base

- Qui nulla è validato su hardware reale; i risultati vengono da documenti, test o simulatori.
- Le protezioni critiche sono fisiche o in un controllore indipendente; nessun ruolo o comando le esclude e ogni nodo resta autonomo.
- Al banco usa un carico fittizio o nessuno stadio RF e rispetta la legge del tuo paese.

## Repository collegati

**NEXUSWAVE** è formato da repository indipendenti. Ognuno ha la sua versione, i suoi test e il suo README; questa è l'intera famiglia:

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - Documentazione, marchio e generatore di README di NEXUSWAVE
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - Contratti, modelli e schemi condivisi di NEXUSWAVE
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - Contratto HTTP, WebSocket e MQTT versionato di NEXUSWAVE
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - Librerie client dell'API di NEXUSWAVE
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - Simulatori, vettori di conformità e banchi di NEXUSWAVE
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - Algoritmi DSP riutilizzabili e motori MPX e RDS
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - Software embedded comune dei nodi NEXUSWAVE
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - Audio IP in MPX stereo e RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - Nodo di generazione RDS
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - Nodo di elaborazione audio e ridondanza delle sorgenti
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - Monitor e analizzatore di audio, MPX e RDS
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - Telemetria, allarmi e controllo autorizzato dei trasmettitori
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - Server API di NEXUSWAVE
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - Trasporto, rilevamento e comunicazione sicura
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - Servizio di telemetria e allarmi del server
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - Componenti web condivisi e regole di design
* **NEXUSWAVE-STUDIO** (questo repository) - Console web di NEXUSWAVE
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - Schermo tattile locale di esercizio
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - Elettronica, meccanica e catena MPX analogica
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - Utilità di prova, diagnostica e manutenzione
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - Installa e aggiorna NEXUSWAVE su un computer
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Controllo remoto e supervisione su Android
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - Gestione e monitoraggio remoti su iPhone
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - Stato e allarmi su un orologio Wear OS

## 👤 Autore

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## Licenza

GPL-3.0-or-later. Vedi [LICENSE](LICENSE). Controlla le licenze del codice di terzi prima di riutilizzarlo.
