// NEXUSWAVE-STUDIO - help of each section of the console (fr).
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
import type { HelpText } from "./types";

const help: HelpText = {
  panel: "Aide de cette section",
  search: "Chercher dans l'aide",
  none: "Aucun sujet d'aide ne contient tous ces mots.",
  start: "Utiliser la console",
  topics: {
    start: [
      "Studio est la console web d'un serveur NEXUSWAVE : elle montre ce que le serveur sait et lui envoie vos ordres. Elle n'active jamais la RF : aucun ordre ne démarre un émetteur.",
      "En haut, « {t.language} » et « {theme.theme} » changent la langue et les couleurs. Ce navigateur retient les deux.",
      "Si le serveur demande qui lit, connectez-vous dans « {acc.accounts} », ou ouvrez « {t.haveReadToken} » et saisissez le jeton de lecture. La session ou le jeton ne durent que tant que cette page est ouverte : après un rechargement, redonnez-les. Sans HTTPS, ils circulent en clair.",
      "Les nœuds, la chaîne audio, les alarmes, les chaînes et l'automatisation sont redemandés toutes les {refresh} secondes.",
      "Tant que le coin indique Données simulées, les valeurs n'ont pas été mesurées sur du matériel réel. Ce logiciel n'a pas été validé sur du matériel réel.",
    ],
    history: [
      "Les mesures que le serveur a conservées de chaque nœud au fil du temps, un graphique par mesure : télémétrie (MPX, source, traitement) et état de sa chaîne audio. Choisissez le nœud et la période. Affichage seul.",
      "La ligne est la moyenne et la bande ombrée va de la mesure la plus basse à la plus haute de chaque pas. Un trou signifie que rien n'est arrivé. Pointez un graphique pour lire un instant.",
      "Le serveur fixe la durée de conservation ; un nœud n'envoie ses mesures que s'il est réglé pour cela. \"{history.csv}\" enregistre les points affichés.",
    ],
    glance: [
      "Les mesures qui comptent, de toutes les sections, au même endroit : nœuds, alarmes actives, niveau, dérive d'horloge, paquets perdus, limiteur de crêtes et RDS de chaque nœud de la chaîne, la voie utilisée ainsi que la source et le profil de l'automatisation.",
      "Un tiret signifie que rien n'a signalé cette valeur.",
    ],
    nodes: [
      "Liste chaque nœud signalé par le serveur, avec « {t.online} » ou « {t.offline} ».",
      "« {t.noNodes} » signifie que le serveur répond mais qu'aucun nœud ne lui a rien envoyé. « {t.noServer} » signifie que la console n'atteint pas le serveur.",
    ],
    alarms: [
      "Chaque alarme active montre son titre, que faire, sa gravité, le nœud et depuis quand. Si l'alarme porte une mesure, elle est affichée aussi, ainsi que la personne qui l'a acquittée.",
      "« {t.acknowledge} » est proposé à un opérateur, technicien ou administrateur connecté. Cela note que l'alarme a été vue ; elle n'est pas levée pour autant.",
      "« {t.alarmHistory} » liste les 20 derniers évènements : déclenchée, acquittée et levée, par qui, et combien de temps l'alarme est restée active.",
      "« Langue des messages d’alarme sur les autres écrans » fixe la langue dans laquelle le serveur les écrit pour les écrans et applications qui n’en choisissent pas. « Tels que les nœuds les écrivent » est le réglage d’usine. Cette console demande toujours sa propre langue.",
    ],
    chain: [
      "Pour chaque nœud de la chaîne audio : niveau en dBFS, dérive d'horloge en ppm, paquets RTP reçus, perdus et réordonnés, limiteur de crêtes et PI et PS du RDS.",
      "Le limiteur de crêtes est sur « {t.limiterActive} » quand il réduit les crêtes, sur « {t.limiterIdle} » quand il est en service sans être nécessaire, ou sur « {t.limiterOff} ».",
      "Cette section ne fait qu'afficher. Rien ne s'y règle.",
      "Les vumètres montrent la crête et la valeur efficace de l'entrée, ainsi que l'excursion, le pilote et le RDS du signal composite, quand le nœud les envoie : zones verte, orange et rouge et crête maintenue. Un nœud sans lecture le dit.",
    ],
    network: [
      "Les mesures réseau des nœuds qui lisent l'audio du réseau : l'écart avec l'instant commun de restitution et, avec deux chemins, lequel apporte des paquets, ceux manqués sur chacun et l'écart entre eux. Un chiffre absent ne s'applique pas.",
      "\"{net.alarm}\" signale une alerte dans les alarmes tant qu'un chemin est muet. L'audio continue par l'autre.",
    ],
    redundancy: [
      "Montre la branche choisie, principale ou de secours, si le choix est automatique ou manuel, la dernière bascule et l'état de chaque branche avec ses raisons.",
      "Un opérateur, technicien ou administrateur connecté dispose de « {ops.useMain} » et « {ops.useBackup} ». « {ops.release} » apparaît tant qu'une branche est choisie à la main, et « {ops.unlock} » tant que la chaîne est verrouillée.",
      "Verrous : « {ops.lockFlapping} » ; « {ops.lockSplit} ».",
      "« {ops.history} » liste les 20 derniers évènements. Tout cela choisit seulement une branche ; la RF n'est jamais activée.",
    ],
    orders: [
      "Connectez-vous comme opérateur, technicien ou administrateur pour voir les ordres et en donner.",
      "Choisissez un nœud et un ordre. « {ops.identify} » ne demande pas de confirmation. « {ops.restart} » (technicien ou administrateur seulement) et « {ops.stop} » demandent de cocher la confirmation avant « {ops.send} ».",
      "« {ops.latest} » liste les 20 derniers ordres, qui les a envoyés et comment ils ont fini : {ops.sent}, {ops.acknowledged}, {ops.done}, {ops.rejected}, {ops.failed} ou {ops.timedOut}. Un ordre envoyé n'est pas fait tant que le nœud n'a pas répondu.",
      "Le démarrage d'un émetteur n'est pas proposé. Si le serveur n'a pas de broker MQTT, rien n'est envoyé.",
    ],
    automation: [
      "Montre la source et le profil choisis maintenant, pourquoi (par défaut, programmation, secours sur silence ou choix manuel) et l'heure utilisée par la programmation. Elle choisit seulement une source et un profil ; elle n'active jamais la RF. Si le serveur a l'automatisation coupée, la section indique « {auto.off} »",
      "Un opérateur, technicien ou administrateur connecté peut choisir à la main : source, profil et « {auto.select} ». Indiquez un nombre de minutes, ou laissez vide pour garder le choix jusqu'à « {auto.release} ».",
      "« {auto.calendar} » montre ce qui est programmé chaque jour de la semaine et à des dates isolées.",
      "Un technicien ou administrateur dispose de « {auto.edit} » : fuseau horaire, sources, profils, ce qui passe quand rien n'est programmé, entrées hebdomadaires ou datées. « {auto.save} » l'envoie au serveur, qui la vérifie. Si quelqu'un a changé la programmation entre-temps, annulez et recommencez.",
      "« {auto.history} » liste les 20 derniers changements.",
      "La bascule sur silence se trouve à la page « {air.title} ».",
    ],
    silence: [
      "Montre ce qui est à l'antenne (source, profil et motif) et si la bascule sur silence est activée. Elle est coupée tant qu'un technicien ou administrateur ne l'active pas. Elle choisit seulement une source ; elle n'active jamais la RF.",
      "Activée, quand la source programmée reste sous le niveau pendant la durée indiquée, la source de secours est choisie, et l'on revient après autant de son. Une source choisie à la main est respectée. « {auto.save} » envoie les réglages au serveur.",
      "Elle a besoin de l'automatisation du serveur. Aujourd'hui ses niveaux viennent seulement de la simulation.",
    ],
    emission: [
      "Une ligne par période ayant la même source, le même profil et le même motif : début, fin, durée et, pour un choix manuel, qui l'a fait. Choisissez l'intervalle ; « {air.csv} » enregistre les lignes affichées.",
      "« {air.interrupted} » signifie que le serveur s'est arrêté pendant la période : sa fin est la dernière écriture. Les périodes simulées ne prouvent aucune diffusion réelle.",
    ],
    silences: [
      "Une ligne par silence signalé par un nœud : nœud, début, fin et durée, les plus récents d’abord. « {air.csv} » les enregistre.",
      "« {quiet.record} » est activé d’usine ; un technicien ou un administrateur peut le couper. « {air.interrupted} » signifie que la fin n’est que le dernier instant connu.",
    ],
    warnings: [
      "Chaque alerte et test envoyé par le serveur : type, nœud, début, fin, qui et comment il s’est terminé. Le journal dit ce que le serveur a envoyé et ce que le nœud a refusé, pas ce qui est à l’antenne.",
      "Une alerte lancée sur le nœud (son panneau ou un autre programme) figure aussi, avec « le nœud lui-même » comme auteur ; elle se termine quand le nœud lève son alarme.",
    ],
    retention: [
      "Combien de temps le serveur conserve les mesures affichées dans « {history.title} ». 24 heures au départ. Un technicien ou administrateur peut le changer, dans la limite de l'espace disque libre et de la mémoire du serveur.",
      "Une durée plus courte supprime les mesures les plus anciennes, après confirmation. 0 désactive l'historique.",
    ],
    transmitter: [
      "Choisissez le nœud d’un émetteur pour voir ce qu’il signale : puissance de sortie, consigne, son maximum, fréquence, verrouillage, sourdine et défaut. Les valeurs d’un nœud simulé sont inventées par lui : rien n’est mesuré.",
      "Pour l’essayer, sur le port série du nœud : set power_control 1, set max_power_w 300, reboot, sim normal, mqtt readings 2000. Le maximum du nœud l’emporte (300 n’est qu’un exemple).",
      "Un technicien ou un administrateur envoie une puissance avec « {tx.send} » et voit la réponse du nœud dessous. Un défaut, un verrouillage ouvert ou la sourdine maintiennent la puissance à 0 W. Rien ici n’active la RF ; essayé uniquement avec un nœud simulé.",
    ],
    power: [
      "La puissance qu'un émetteur doit avoir au long de la semaine, par nœud. L'horaire est arrêté tant que « {power.on} » n'est pas coché et enregistré, et aucune puissance ne dépasse « {power.max} ». Le profil choisit seulement ce qui est affiché.",
      "Avec « {tx.sendOn} » désactivé (d’usine), rien n’atteint le nœud, et « {tx.muteOn} » le maintient à 0 W. Défaut, verrouillage et sourdine passent avant l’horaire et le motif est affiché. Seul un administrateur ou un technicien peut enregistrer. La RF n’est jamais activée. Un nœud sans rapport depuis 3 minutes ne retient plus rien et l’horaire reprend de lui-même. Une puissance supérieure au maximum du nœud y est limitée, avec un avertissement.",
    ],
    rds: [
      "Le profil (Basique, Intermédiaire, Avancé, Complet, RDS2) choisit ce qui est affiché et est mémorisé pour chaque personne dans ce navigateur. À partir d'Avancé, le serveur tient les textes en direct d'un nœud : noms et RadioText à tour de rôle, sources de données, grille horaire et messages programmés, chacun avec son interrupteur, tout désactivé jusqu'à activation. RDS2 montre ce que montre Complet et la partie RDS2, désactivée ; rien n'est activé.",
      "L'éditeur travaille dans ce navigateur et n'exige pas de connexion pour modifier. « {rds.open} » lit un fichier .rds et « {rds.save} » télécharge les réglages sous station-PI.rds.",
      "Il contient le code PI (quatre chiffres hexadécimaux), le nom du programme (8 caractères au plus, fixe ou défilant), RadioText (64 au plus), le type de programme, les indicateurs trafic et autres, les fréquences alternatives, l'heure et jusqu'à 8 autres réseaux (EON).",
      "Le code de langue se choisit dans la liste d'ETSI TS 101 756, avec recherche par nom ou code.",
      "Le nom du type de programme, les codes pays étendu et langue, le nom long, RadioText Plus (titre et artiste) et la suite de groupes sont facultatifs. L'aperçu dessine la saisie ; ce n'est pas la lecture d'un récepteur.",
      "Les problèmes sont listés sous les champs ; enregistrer et envoyer restent désactivés tant qu'ils subsistent. Quand les réglages sont justes, l'éditeur liste les noms envoyés à un récepteur.",
      "Pour les envoyer à un nœud, connectez-vous comme opérateur, technicien ou administrateur, choisissez le nœud RDS (la liste contient tous les nœuds, pas seulement les nœuds RDS), cochez la confirmation et appuyez sur « {rds.sendRds} ». La réponse du nœud apparaît sous « {ops.orders} ». L'envoi à un nœud réel n'a pas été essayé.",
      "Le type de programme 31 est l'alerte d'urgence : les récepteurs y réagissent.",
      "Le profil complet ajoute l'entrée UECP, les groupes libres et les applications de données ouvertes ; l'avancé, la grille suivie par le nœud et l'entrée « titre en cours ». Tout est désactivé tant que vous ne l'activez pas.",
      "Les entrées UECP et « titre en cours » n'ont pas de mot de passe : indiquez la seule adresse autorisée ou gardez leurs ports dans un réseau de confiance. Tant qu'une est active, un avertissement reste affiché, quel que soit le profil.",
      "Les messages de trafic (TMC) et les alertes d’urgence (EWS) sont dans le profil complet. Les deux sont désactivés d’usine, dans ces réglages (\"{warn.tmcOn}\", \"{warn.ewsOn}\") et sur le serveur (\"{warn.allowTmc}\", \"{warn.allowEws}\", que seul un administrateur change). Rien n’a été vérifié avec un récepteur.",
      "Un test ou une alerte est lancé par un administrateur ou un technicien : choisissez le nœud, cochez \"{warn.confirm}\" et appuyez sur \"{warn.startTest}\" ou \"{warn.startAlarm}\". Un bandeau rouge reste sur tous les écrans tant qu’il dure, avec \"{warn.end}\". Il s’arrête seul après 30 minutes sauf si la durée maximale dit autre chose (0 : sans limite), et aucun autre réglage n’est envoyé à ce nœud pendant ce temps. Les opérateurs ne peuvent la lancer que si \"{warn.allowOperator}\" est activé sur le serveur ; un administrateur le change et il est désactivé d’usine.",
    ],
    accounts: [
      "Connectez-vous avec votre nom et votre mot de passe, plus un code ou un code de récupération si le second facteur est activé. Le serveur a besoin d'un dossier de données pour avoir des comptes.",
      "Le premier compte se crée avec le jeton d'administrateur du serveur, et doit être un administrateur.",
      "Rôles : un observateur ne fait que lire ; un opérateur acquitte aussi les alarmes et donne des ordres, sauf redémarrer un nœud ; un technicien peut aussi redémarrer des nœuds et modifier la programmation ; un administrateur gère en plus les comptes.",
      "Vous pouvez changer votre mot de passe (12 caractères ou plus) et activer le second facteur avec le code QR. Les codes de récupération ne sont montrés qu'une fois : enregistrez-les. De nouveaux codes remplacent les anciens.",
      "Un administrateur ajoute et supprime des comptes, change les rôles et les mots de passe, réinitialise un second facteur, et télécharge ou restaure une sauvegarde protégée par une phrase secrète. La restauration demande de saisir restore et déconnecte tout le monde.",
      "Le journal d'audit, pour un administrateur ou un technicien, montre les 100 dernières entrées. Sans dossier de données, il est perdu au redémarrage du serveur.",
      "Chaque champ de mot de passe ou de jeton a un œil qui montre la saisie.",
    ],
    updates: [
      "Pour un administrateur ou technicien connecté, ou avec le jeton d'administrateur. Le serveur refuse ce que votre rôle ne permet pas, et les mises à jour peuvent y être désactivées.",
      "Pour le serveur et Studio, la version installée est affichée. Utilisez « {t.upCheck} », ou « {t.upFromFile} » avec le paquet (.tgz) et son fichier de signature (.sig.json).",
      "Seuls les paquets signés sont acceptés. Depuis cette page, rien ne s'installe tant que vous n'avez pas saisi le nom du programme et appuyé sur « {t.upInstall} ». Si la nouvelle version ne va pas, la précédente repart ; « {t.upGoBack} » y revient à la main.",
      "Attendez cinq minutes entre deux installations. Après une mise à jour de Studio, rechargez la page. Une machine simulée le dit : rien de réel n'y est modifié.",
      "Sous les programmes, les paquets Debian de la machine : recherchez, lisez la liste, puis saisissez system pour mettre à niveau exactement cette liste. Aucun paquet n'est retiré, la version de Debian ne change jamais et rien ne redémarre seul. Désactivé tant que la machine ne l'autorise pas.",
      "Micrologiciel d'un nœud, pour un administrateur : envoyez une image signée, indiquez le nœud, son adresse, le SHA-256 et le certificat (PEM) de son panneau et son mot de passe, puis saisissez le nom du nœud. Rien de cela n'est conservé. Désactivé sur le serveur tant qu'il n'est pas activé.",
    ],
    pairing: [
      "Deux interrupteurs, désactivés d'usine, que seul un administrateur change : \"{pair.pairing}\" et \"{pair.discovery}\". Aucun ne donne accès à qui que ce soit : la personne se connecte toujours.",
      "\"{pair.make}\" affiche un code QR qui sert une fois, pendant cinq minutes. Il contient l'adresse, l'empreinte du certificat et un code à usage unique ; ni mot de passe ni jeton. Dans l'application, choisissez de scanner le code sur l'écran de connexion.",
      "Tant que la découverte est active, l'application peut lister les serveurs du réseau local. Une réponse sur un réseau ne prouve pas qui l'a envoyée : comparez l'empreinte affichée dans l'application avec \"{pair.fingerprint}\" ici avant de l'utiliser.",
    ],
    notices: [
      "Les rapports programmés du service de supervision peuvent arriver par e-mail et Telegram. Seul un administrateur règle les canaux, et les deux sont désactivés d'usine.",
      "Le mot de passe et le jeton du bot sont saisis ici et ne sont plus jamais affichés. Si le serveur de messagerie, le port, la protection ou l'utilisateur change, saisissez de nouveau le mot de passe.",
      "\"{note.test}\" envoie un court message avec les réglages enregistrés.",
    ],
    system: [
      "Pour un administrateur ou technicien connecté, ou avec le jeton d'administrateur.",
      "Montre la version du serveur, la durée de marche, la mémoire et le disque libres, la température, le dossier de données, MQTT et les mises à jour. Ces valeurs ne se rafraîchissent pas seules : utilisez « {sys.refresh} ».",
      "« {sys.showLogs} » montre les 500 dernières lignes du journal du serveur, téléchargeables. « {sys.diagnostics} » enregistre un fichier sans jetons, mots de passe, noms de compte ni adresses réseau ; il nomme les nœuds.",
      "« {sys.restart} » n'apparaît que si le serveur l'autorise, et demande confirmation. Les sessions sont fermées.",
    ],
    help: [
      "Chaque section a son « {ui.panel} ». Ce panneau les réunit toutes.",
      "Tapez un ou plusieurs mots pour chercher : les sujets qui les contiennent tous sont affichés. Majuscules et accents sont sans importance.",
      "L'aide décrit cette version de Studio. L'effet d'une commande dépend aussi de la version et des réglages du serveur.",
    ],
  },
};
export default help;
