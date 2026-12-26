// NEXUSWAVE-STUDIO - help of each section of the console (it).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import type { HelpText } from "./types";

const help: HelpText = {
  panel: "Aiuto di questa sezione",
  search: "Cerca nell'aiuto",
  none: "Nessun argomento contiene tutte queste parole.",
  start: "Uso della console",
  topics: {
    start: [
      "Studio è la console web di un server NEXUSWAVE: mostra ciò che il server sa e gli invia i tuoi ordini. Non attiva mai la RF: non ha alcun ordine per avviare un trasmettitore.",
      "In alto, «{t.language}» e «{theme.theme}» cambiano la lingua e i colori. Il browser ricorda entrambi.",
      "Se il server chiede chi legge, accedi in «{acc.accounts}», oppure apri «{t.haveReadToken}» e scrivi il token di lettura. La sessione o il token durano solo finché questa pagina è aperta: dopo un ricaricamento vanno ridati. Senza HTTPS viaggiano non cifrati.",
      "Nodi, catena audio, allarmi, catene e automazione vengono richiesti di nuovo ogni {refresh} secondi.",
      "Finché nell'angolo compare Dati simulati, i valori non sono stati misurati su apparecchi reali. Questo software non è stato validato su apparecchi reali.",
    ],
    history: [
      "Le letture che il server ha conservato di ogni nodo nel tempo, un grafico per lettura: telemetria (MPX, sorgente, elaborazione) e stato della sua catena audio. Scegliere il nodo e l'intervallo. Mostra soltanto.",
      "La linea è la media e la fascia ombreggiata va dalla lettura più bassa alla più alta di ogni passo. Un vuoto significa che non è arrivato nulla. Puntare un grafico per leggere un istante.",
      "Il server stabilisce per quanto tempo conserva le letture; un nodo le invia solo se è impostato per farlo. \"{history.csv}\" salva i punti mostrati.",
    ],
    glance: [
      "Le letture che contano, di tutte le sezioni, in un solo posto: nodi, allarmi attivi, livello, deriva dell'orologio, pacchetti persi, limitatore di picco e RDS di ogni nodo della catena, il ramo in uso e la sorgente e il profilo dell'automazione.",
      "Un trattino significa che nulla ha segnalato quel valore.",
    ],
    nodes: [
      "Elenca ogni nodo segnalato dal server, con «{t.online}» o «{t.offline}».",
      "«{t.noNodes}» significa che il server risponde ma nessun nodo gli ha inviato nulla. «{t.noServer}» significa che la console non raggiunge il server.",
    ],
    alarms: [
      "Ogni allarme attivo mostra titolo, cosa fare, gravità, nodo e da quando. Se l'allarme porta una lettura, compare anche questa, insieme a chi lo ha preso in carico.",
      "«{t.acknowledge}» è offerto a un operatore, tecnico o amministratore che ha effettuato l'accesso. Registra che l'allarme è stato visto; non lo chiude.",
      "«{t.alarmHistory}» elenca gli ultimi 20 eventi: scattato, preso in carico e rientrato, da chi, e per quanto tempo l'allarme è rimasto attivo.",
      "«Lingua dei messaggi di allarme sugli altri schermi» imposta la lingua in cui il server li scrive per schermi e app che non ne scelgono una. «Come li scrivono i nodi» è l’impostazione di fabbrica. Questa console chiede sempre la propria lingua.",
    ],
    chain: [
      "Per ogni nodo della catena audio: livello in dBFS, deriva dell'orologio in ppm, pacchetti RTP ricevuti, persi e riordinati, limitatore di picco e PI e PS dell'RDS.",
      "Il limitatore di picco è su «{t.limiterActive}» quando sta riducendo i picchi, su «{t.limiterIdle}» quando è inserito ma non serve, oppure su «{t.limiterOff}».",
      "Questa sezione mostra soltanto. Qui non si regola nulla.",
      "Gli indicatori di livello mostrano picco e RMS dell'ingresso, e deviazione, pilota e RDS del segnale composito, quando il nodo li invia: zone verde, ambra e rossa e picco mantenuto. Un nodo senza letture lo dice.",
    ],
    network: [
      "Le letture di rete dei nodi che riproducono audio dalla rete: l'errore rispetto al tempo comune di riproduzione e, con due percorsi, quale porta pacchetti, quelli mancati su ciascuno e la differenza tra loro. Un valore assente non si applica.",
      "\"{net.alarm}\" genera un avviso negli allarmi finché un percorso è muto. L'audio continua sull'altro.",
    ],
    redundancy: [
      "Mostra quale ramo è scelto, principale o di riserva, se la scelta è automatica o manuale, l'ultima commutazione e lo stato di ogni ramo con i motivi.",
      "Un operatore, tecnico o amministratore che ha effettuato l'accesso ha «{ops.useMain}» e «{ops.useBackup}». «{ops.release}» compare mentre un ramo è scelto a mano, e «{ops.unlock}» mentre la catena è bloccata.",
      "Blocchi: «{ops.lockFlapping}»; «{ops.lockSplit}».",
      "«{ops.history}» elenca gli ultimi 20 eventi. Tutto questo sceglie solo un ramo; non attiva mai la RF.",
    ],
    orders: [
      "Accedi come operatore, tecnico o amministratore per vedere gli ordini e darli.",
      "Scegli un nodo e un ordine. «{ops.identify}» non richiede conferma. «{ops.restart}» (solo tecnico o amministratore) e «{ops.stop}» richiedono di spuntare la conferma prima di «{ops.send}».",
      "«{ops.latest}» elenca gli ultimi 20 ordini, chi li ha inviati e come sono finiti: {ops.sent}, {ops.acknowledged}, {ops.done}, {ops.rejected}, {ops.failed} o {ops.timedOut}. Un ordine inviato non è eseguito finché il nodo non risponde.",
      "L'avvio di un trasmettitore non è offerto. Se il server non ha un broker MQTT, non viene inviato nulla.",
    ],
    automation: [
      "Mostra la sorgente e il profilo scelti adesso, il motivo (predefinito, programmazione, riserva per silenzio o scelta a mano) e l'ora usata dalla programmazione. Sceglie solo sorgente e profilo; non attiva mai la RF. Se sul server l'automazione è spenta, la sezione dice «{auto.off}»",
      "Un operatore, tecnico o amministratore che ha effettuato l'accesso può scegliere a mano: sorgente, profilo e «{auto.select}». Indica i minuti, oppure lascia vuoto per mantenere la scelta fino a «{auto.release}».",
      "«{auto.calendar}» mostra ciò che è programmato in ogni giorno della settimana e in date singole.",
      "Un tecnico o amministratore ha «{auto.edit}»: fuso orario, sorgenti, profili, cosa va in onda quando non c'è nulla in programma, voci settimanali o con data. «{auto.save}» la invia al server, che la controlla. Se nel frattempo qualcun altro l'ha cambiata, annulla e modifica di nuovo.",
      "«{auto.history}» elenca le ultime 20 modifiche.",
      "La commutazione per silenzio è nella pagina «{air.title}».",
    ],
    silence: [
      "Mostra ciò che è in onda (sorgente, profilo e motivo) e se la commutazione per silenzio è attiva. È spenta finché un tecnico o amministratore non la attiva. Sceglie solo una sorgente; non attiva mai la RF.",
      "Se è attiva, quando la sorgente programmata resta sotto il livello per il tempo indicato si sceglie la sorgente di riserva, e si torna dopo altrettanto suono. Una sorgente scelta a mano resta. «{auto.save}» invia le impostazioni al server.",
      "Richiede l'automazione del server. Oggi i suoi livelli vengono solo dalla simulazione.",
    ],
    emission: [
      "Una riga per ogni periodo con la stessa sorgente, profilo e motivo: inizio, fine, durata e, per una scelta a mano, chi l'ha fatta. Scegli l'intervallo; «{air.csv}» salva le righe mostrate.",
      "«{air.interrupted}» significa che il server si è fermato durante il periodo: la fine è l'ultima scrittura. I periodi simulati non documentano una trasmissione reale.",
    ],
    silences: [
      "Una riga per ogni silenzio segnalato da un nodo: nodo, inizio, fine e durata, i più recenti per primi. «{air.csv}» li salva.",
      "«{quiet.record}» è attivo di fabbrica; un tecnico o amministratore può spegnerlo. «{air.interrupted}» significa che la fine è solo l’ultimo istante noto.",
    ],
    warnings: [
      "Ogni allarme e prova inviati dal server: tipo, nodo, inizio, fine, chi e come è terminato. Il registro dice cosa ha inviato il server e cosa ha rifiutato il nodo, non cosa è in onda.",
      "È elencato anche l’avviso avviato sul nodo (dal suo pannello o da un altro programma), con \"il nodo stesso\" come autore; termina quando il nodo ritira il suo allarme.",
    ],
    retention: [
      "Per quanto tempo il server conserva le letture mostrate in «{history.title}». Di fabbrica 24 ore. Un tecnico o amministratore può cambiarlo, fino a quanto entra nello spazio libero su disco e nella memoria del server.",
      "Un tempo più breve cancella le letture più vecchie, dopo conferma. 0 disattiva lo storico.",
    ],
    transmitter: [
      "Scegliere il nodo di un trasmettitore per vedere cosa comunica: potenza in uscita, valore richiesto, il suo massimo, frequenza, interblocco, silenziamento e guasto. I valori di un nodo simulato li inventa il nodo stesso: nulla è misurato.",
      "Per provarlo, sulla porta seriale del nodo: set power_control 1, set max_power_w 300, reboot, sim normal, mqtt readings 2000. Il massimo del nodo prevale (300 è solo un esempio).",
      "Un tecnico o amministratore invia una potenza con «{tx.send}» e vede sotto la risposta del nodo. Un guasto, l’interblocco aperto o il silenziamento trattengono la potenza a 0 W. Qui nulla accende la RF; provato solo con un nodo simulato.",
    ],
    power: [
      "La potenza che un trasmettitore deve avere durante la settimana, per nodo. È spento finché non si seleziona «{power.on}» e si salva, e nessuna potenza supera «{power.max}». Il profilo sceglie solo cosa mostrare.",
      "Con «{tx.sendOn}» spento (di fabbrica) nulla raggiunge il nodo, e «{tx.muteOn}» lo tiene a 0 W. Guasto, interblocco e silenziamento precedono l’orario e il motivo è mostrato. Solo un amministratore o un tecnico può salvare. La RF non si accende mai. Un nodo senza rapporti da 3 minuti non trattiene più nulla e l’orario riprende da solo. Una potenza sopra il massimo del nodo viene limitata a quel valore, con un avviso.",
    ],
    rds: [
      "Il profilo (Base, Intermedio, Avanzato, Completo, RDS2) sceglie cosa mostrare ed è ricordato per ogni persona in questo browser. Da Avanzato, il server gestisce i testi dal vivo di un nodo: nomi e RadioText a turno, fonti dati, fasce orarie e messaggi a orario, ognuno con il proprio interruttore, tutto spento finché non lo attivi. RDS2 mostra ciò che mostra Completo e la parte RDS2, spenta; non accende nulla.",
      "L'editor lavora in questo browser e non richiede l'accesso per modificare. «{rds.open}» legge un file .rds e «{rds.save}» scarica le impostazioni come station-PI.rds.",
      "Contiene il codice PI (quattro cifre esadecimali), il nome del programma (fino a 8 caratteri, fisso o scorrevole), RadioText (fino a 64), il tipo di programma, gli indicatori di traffico e altri, le frequenze alternative, l'ora e fino a 8 altre reti (EON).",
      "Il codice lingua si sceglie dall'elenco di ETSI TS 101 756, con ricerca per nome o codice.",
      "Il nome del tipo di programma, i codici paese esteso e lingua, il nome lungo, RadioText Plus (titolo e artista) e la sequenza di gruppi sono facoltativi. L'anteprima disegna quanto scritto; non è la lettura di un ricevitore.",
      "I problemi sono elencati sotto i campi; salvare e inviare restano disattivati finché non sono risolti. Quando le impostazioni sono corrette, l'editor elenca i nomi inviati a un ricevitore.",
      "Per inviarle a un nodo, accedi come operatore, tecnico o amministratore, scegli il nodo RDS (l'elenco ha tutti i nodi, non solo quelli RDS), spunta la conferma e premi «{rds.sendRds}». La risposta del nodo compare in «{ops.orders}». L'invio a un nodo reale non è stato provato.",
      "Il tipo di programma 31 è l'allarme di emergenza: i ricevitori vi reagiscono.",
      "Il profilo completo aggiunge l'ingresso UECP, i gruppi liberi e le applicazioni dati aperte; l'avanzato l'orario seguito dal nodo e l'ingresso «in riproduzione». Tutto è spento finché non lo attivi.",
      "Gli ingressi UECP e «in riproduzione» non hanno password: indica l'unico indirizzo ammesso o tieni le porte in una rete fidata. Finché uno è attivo resta visibile un avviso, con qualsiasi profilo.",
      "I messaggi sul traffico (TMC) e le allerte di emergenza (EWS) sono nel profilo completo. Entrambi sono spenti di fabbrica, in queste impostazioni (\"{warn.tmcOn}\", \"{warn.ewsOn}\") e nel server (\"{warn.allowTmc}\", \"{warn.allowEws}\", che solo un amministratore cambia). Nulla è stato verificato con un ricevitore.",
      "Una prova o un allarme è avviato da un amministratore o da un tecnico: scegliere il nodo, spuntare \"{warn.confirm}\" e premere \"{warn.startTest}\" o \"{warn.startAlarm}\". Finché dura resta un avviso rosso su ogni schermata, con \"{warn.end}\". Termina da solo dopo 30 minuti salvo diversa durata massima (0: nessun limite), e intanto a quel nodo non vanno altre impostazioni. Gli operatori possono avviarlo solo con \"{warn.allowOperator}\" acceso nel server; lo cambia un amministratore ed è spento di fabbrica.",
    ],
    accounts: [
      "Accedi con nome e password, e con un codice o un codice di recupero se hai attivo il secondo fattore. Il server ha bisogno di una cartella dati per avere account.",
      "Il primo account si crea con il token di amministratore del server e deve essere un amministratore.",
      "Ruoli: un osservatore legge soltanto; un operatore inoltre prende in carico gli allarmi e dà ordini, tranne il riavvio di un nodo; un tecnico può anche riavviare i nodi e modificare la programmazione; un amministratore gestisce anche gli account.",
      "Puoi cambiare la password (12 caratteri o più) e attivare il secondo fattore con il codice QR. I codici di recupero sono mostrati una sola volta: salvali. Quelli nuovi sostituiscono i precedenti.",
      "Un amministratore aggiunge e rimuove account, cambia ruoli e password, reimposta un secondo fattore e scarica o ripristina una copia protetta da una passphrase. Il ripristino chiede di scrivere restore e disconnette tutti.",
      "Il registro di controllo, per un amministratore o tecnico, mostra le ultime 100 voci. Senza cartella dati si perde al riavvio del server.",
      "Ogni campo di password o token ha un occhio che mostra ciò che si scrive.",
    ],
    updates: [
      "Per un amministratore o tecnico che ha effettuato l'accesso, o con il token di amministratore. Il server rifiuta ciò che il tuo ruolo non consente, e gli aggiornamenti possono essere disattivati.",
      "Per il server e Studio mostra la versione installata. Usa «{t.upCheck}», oppure «{t.upFromFile}» con il pacchetto (.tgz) e il suo file di firma (.sig.json).",
      "Sono accettati solo pacchetti firmati. Da qui non si installa nulla finché non scrivi il nome del programma e premi «{t.upInstall}». Se la nuova versione non funziona bene, torna in esecuzione la precedente; «{t.upGoBack}» ci torna a mano.",
      "Attendi cinque minuti tra un'installazione e l'altra. Dopo aver aggiornato Studio, ricarica la pagina. Una macchina simulata lo dichiara: lì non cambia nulla di reale.",
      "Sotto i programmi ci sono i pacchetti Debian della macchina: cerca, leggi l'elenco e scrivi system per aggiornare esattamente quell'elenco. Nessun pacchetto viene rimosso, la versione di Debian non cambia e nulla si riavvia da solo. Disattivato finché la macchina non lo consente.",
      "Firmware di un nodo, per un amministratore: carica un'immagine firmata, indica il nodo, l'indirizzo, lo SHA-256 e il certificato (PEM) del suo pannello e la password del pannello, e scrivi il nome del nodo. Nulla di ciò viene conservato. Spento sul server finché non lo si attiva.",
    ],
    pairing: [
      "Due interruttori, spenti di fabbrica, che cambia solo un amministratore: \"{pair.pairing}\" e \"{pair.discovery}\". Nessuno dà accesso a qualcuno: la persona deve comunque accedere.",
      "\"{pair.make}\" mostra un QR che vale una volta, per cinque minuti. Contiene l'indirizzo, l'impronta del certificato e un codice monouso; né password né token. Nell'app, scegli di scansionare il codice nella schermata di accesso.",
      "Con il rilevamento attivo l'app può elencare i server della rete locale. Una risposta in rete non prova chi l'ha inviata: confronta l'impronta mostrata dall'app con \"{pair.fingerprint}\" qui prima di usarla.",
    ],
    notices: [
      "I rapporti programmati del servizio di monitoraggio possono arrivare per e-mail e Telegram. Solo un amministratore configura i canali, ed entrambi sono spenti di fabbrica.",
      "La password e il token del bot si scrivono qui e non vengono più mostrati. Se cambiano server di posta, porta, protezione o utente, riscrivere la password.",
      "\"{note.test}\" invia un breve messaggio con le impostazioni salvate.",
    ],
    system: [
      "Per un amministratore o tecnico che ha effettuato l'accesso, o con il token di amministratore.",
      "Mostra versione del server, tempo di attività, memoria e disco liberi, temperatura, cartella dati, MQTT e aggiornamenti. Non si aggiornano da soli: usa «{sys.refresh}».",
      "«{sys.showLogs}» mostra le ultime 500 righe del registro del server, scaricabili. «{sys.diagnostics}» salva un file senza token, password, nomi di account né indirizzi di rete; i nodi sono nominati.",
      "«{sys.restart}» compare solo se il server lo consente, e prima chiede conferma. Le sessioni vengono chiuse.",
    ],
    help: [
      "Ogni sezione ha il suo «{ui.panel}». Questo pannello li riunisce tutti.",
      "Scrivi una o più parole per cercare: compaiono gli argomenti che le contengono tutte. Maiuscole e accenti non contano.",
      "L'aiuto descrive questa versione di Studio. L'effetto di un comando dipende anche dalla versione e dalle impostazioni del server.",
    ],
  },
};
export default help;
