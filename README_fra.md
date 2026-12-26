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
  <b>Français</b> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

### Console web de NEXUSWAVE

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL--3.0--or--later-0284c7.svg" alt="License">
  <img src="https://img.shields.io/badge/Version-0.1.0-1d4ed8.svg" alt="Version">
  <img src="https://img.shields.io/badge/Maturity-scaffolding-94a3b8.svg" alt="Maturity">
</p>

---

**Où en est le projet :** version 0.1.0. Au-delà du squelette, il y a les premiers éléments de la chaîne audio, des comptes facultatifs et des mises à jour désactivées par défaut, essayés seulement avec des tests automatiques et en simulation ; les autres fonctions ci-dessous sont prévues. Rien n'a été essayé sur du matériel réel.

| | |
|---|---|
| Tests | 152 (`node --test`) |

## Vue d'ensemble

NEXUSWAVE est une plateforme modulaire de nœuds, de sous-systèmes et d'outils pour générer, traiter, distribuer, surveiller et contrôler la radiodiffusion FM analogique. Elle travaille en MPX bande de base ; elle ne génère ni n'amplifie de RF.

La console dans le navigateur pour gérer un ou plusieurs nœuds par le serveur. Les nœuds restent autonomes. Elle affiche aujourd'hui l'état du serveur et la liste des nœuds. Elle propose aussi une vue de la chaîne audio, lue sur le serveur à un intervalle défini dans un fichier de réglages (cinq secondes par défaut, jamais moins d'une), avec les valeurs simulées par le serveur marquées comme simulées ; ses erreurs d'API portent l'état HTTP et le code du serveur. Elle n'a été ouverte que dans un navigateur sans fenêtre, pour les captures ci-dessous. Avec un serveur qui demande un jeton de lecture, il le demande à la personne et ne le garde que dans la mémoire de la page. Elle a un panneau des comptes (connexion avec second facteur facultatif et, selon le rôle, gestion des comptes, lecture du journal d'audit, sauvegarde ou restauration chiffrée) et un panneau des mises à jour pour l'administrateur, qui exige que les mises à jour soient activées sur le serveur, où elles sont désactivées par défaut. Les thèmes de couleur se choisissent dans l'en-tête. Les panneaux des comptes et des mises à jour n'ont pas été essayés dans un navigateur face au serveur, et seul le thème de la marque a été vu. Un éditeur RDS vérifie les réglages d'une station et les enregistre dans un fichier ; un opérateur, technicien ou administrateur connecté peut aussi les envoyer à un nœud RDS par le serveur. L'envoi n'a pas été essayé avec un nœud réel. L'éditeur prend aussi le nom du type de programme, les codes de pays et de langue, le nom long, RadioText Plus et une suite de groupes, et dessine un aperçu de la saisie. Elle montre les alarmes actives et leur historique, avec le titre et l'action de chacune en huit langues, et permet aux rôles autorisés de les acquitter. Ce panneau n'a pas été vu dans un navigateur. Une zone Historique trace les mesures que le serveur conserve pour chaque nœud, de 15 minutes à 30 jours, avec les valeurs simulées marquées et un téléchargement CSV ; essayée uniquement avec des mesures inventées et simulées. Elle a un horaire de puissance dans une zone Émetteur, un éditeur RDS à cinq profils, de Basique à Complet et RDS2, et à partir du profil Avancé les textes en direct d'un nœud, une page d'émission avec le passage sur une source de secours en cas de silence (désactivé tant qu'on ne l'active pas) et le journal d'émission avec téléchargement CSV, ainsi que le réglage de la durée de conservation de l'historique par le serveur. Tout cela ne fonctionne que sur la simulation et demande un NEXUSWAVE-SERVER avec ces routes. La zone Émetteur montre aussi ce que rapporte le nœud d'un émetteur, envoie à la main une consigne de puissance et indique ce qui maintient la puissance à zéro, et la zone Émission tient un journal des silences avec téléchargement CSV ; essayé avec des messages de nœud inventés, pas avec un nœud. Sa zone Système appaire un téléphone par QR code et active la découverte du serveur sur le réseau local, les deux désactivés d'usine et modifiés par un administrateur. La zone Émetteur avertit aussi lorsqu'une puissance a été limitée au maximum du nœud, et n'affiche plus la puissance comme retenue pour un nœud dont le rapport est ancien. Tests automatiques seulement ; non essayé avec un téléphone. Son éditeur RDS propose aussi, dans le profil Complet, les messages de trafic (TMC) et les alertes d'urgence (EWS), désactivés d'usine : les interrupteurs du serveur, un test ou une alarme avec confirmation, un avis dans toutes les zones tant qu'elle est active, sa durée maximale et le journal des alertes. Vérifié avec aucun récepteur. Un administrateur peut autoriser les opérateurs à lancer une alarme ou un test d'urgence depuis la console (désactivé d'usine). Sa page des mises à jour peut aussi mettre à niveau les paquets Debian de la machine et envoyer un micrologiciel signé à un nœud, deux fonctions désactivées tant qu'on ne les active pas et essayées en simulation seulement.

## Captures d'écran

<p align="center">
  <img src="docs/screenshots/studio-dark.png" alt="Console avec son menu par domaines et les mesures en un coup d'œil, apparence sombre (par défaut). Données simulées : la chaîne simulée du serveur et les battements de NEXUSWAVE-TEST." width="80%">
</p>

<p align="center"><em>Console avec son menu par domaines et les mesures en un coup d'œil, apparence sombre (par défaut). Données simulées : la chaîne simulée du serveur et les battements de NEXUSWAVE-TEST.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-light.png" alt="Le même écran en apparence claire, choisie dans l'en-tête, avec des données simulées." width="80%">
</p>

<p align="center"><em>Le même écran en apparence claire, choisie dans l'en-tête, avec des données simulées.</em></p>

<p align="center">
  <img src="docs/screenshots/studio-phone.png" alt="À la largeur d'un téléphone, avec des données simulées." width="40%">
</p>

<p align="center"><em>À la largeur d'un téléphone, avec des données simulées.</em></p>

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="L'écran de connexion d'un serveur qui demande qui consulte." width="70%">
</p>

<p align="center"><em>L'écran de connexion d'un serveur qui demande qui consulte.</em></p>

<p align="center">
  <img src="docs/screenshots/area-chain.png" alt="Le domaine de la chaîne audio : chaque nœud et la chaîne principale et de secours, simulés." width="70%">
</p>

<p align="center"><em>Le domaine de la chaîne audio : chaque nœud et la chaîne principale et de secours, simulés.</em></p>

<p align="center">
  <img src="docs/screenshots/area-automation.png" alt="Le domaine de l'automatisation, avec des niveaux simulés. Il ne fait que choisir une source et un profil." width="70%">
</p>

<p align="center"><em>Le domaine de l'automatisation, avec des niveaux simulés. Il ne fait que choisir une source et un profil.</em></p>

<p align="center">
  <img src="docs/screenshots/area-orders.png" alt="Les ordres aux nœuds, dans un groupe à part à la fin du menu. Le démarrage d'un émetteur n'est pas proposé." width="70%">
</p>

<p align="center"><em>Les ordres aux nœuds, dans un groupe à part à la fin du menu. Le démarrage d'un émetteur n'est pas proposé.</em></p>

<p align="center">
  <img src="docs/screenshots/area-rds.png" alt="L'éditeur RDS avec des réglages inventés et l'aperçu de ce qu'ils disent. C'est un dessin de la saisie, pas la lecture d'un récepteur ; rien n'est envoyé." width="70%">
</p>

<p align="center"><em>L'éditeur RDS avec des réglages inventés et l'aperçu de ce qu'ils disent. C'est un dessin de la saisie, pas la lecture d'un récepteur ; rien n'est envoyé.</em></p>

<p align="center">
  <img src="docs/screenshots/area-history.png" alt="L'historique des mesures d'un nœud, issues de la chaîne audio simulée du serveur : toutes les valeurs sont simulées." width="70%">
</p>

<p align="center"><em>L'historique des mesures d'un nœud, issues de la chaîne audio simulée du serveur : toutes les valeurs sont simulées.</em></p>

<p align="center">
  <img src="docs/screenshots/area-emission.png" alt="Émission : l'état des sources, le journal des silences et celui des alertes, avec des données simulées." width="70%">
</p>

<p align="center"><em>Émission : l'état des sources, le journal des silences et celui des alertes, avec des données simulées.</em></p>

<p align="center">
  <img src="docs/screenshots/area-transmitter.png" alt="La zone émetteur et son horaire de puissance. Les nœuds sont simulés ; rien n'est émis." width="70%">
</p>

<p align="center"><em>La zone émetteur et son horaire de puissance. Les nœuds sont simulés ; rien n'est émis.</em></p>

<p align="center">
  <img src="docs/screenshots/area-system.png" alt="Système : conservation, appairage d'un téléphone et serveur, avec les interrupteurs coupés d'usine." width="70%">
</p>

<p align="center"><em>Système : conservation, appairage d'un téléphone et serveur, avec les interrupteurs coupés d'usine.</em></p>

<p align="center">
  <img src="docs/screenshots/area-help.png" alt="Aide et à propos : versions et liens." width="70%">
</p>

<p align="center"><em>Aide et à propos : versions et liens.</em></p>

<p align="center">
  <img src="docs/screenshots/accounts.png" alt="Comptes, sauvegarde et journal, avec un administrateur créé pour la capture. Les heures du journal sont masquées." width="70%">
</p>

<p align="center"><em>Comptes, sauvegarde et journal, avec un administrateur créé pour la capture. Les heures du journal sont masquées.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Activation du second facteur. Le code QR et le secret sont masqués." width="70%">
</p>

<p align="center"><em>Activation du second facteur. Le code QR et le secret sont masqués.</em></p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Codes de récupération, affichés une seule fois (masqués ici)." width="70%">
</p>

<p align="center"><em>Codes de récupération, affichés une seule fois (masqués ici).</em></p>

<p align="center">
  <img src="docs/screenshots/updates.png" alt="Mises à jour avec le simulateur du serveur : une version inventée pour l'essai, vérifiée et en attente." width="70%">
</p>

<p align="center"><em>Mises à jour avec le simulateur du serveur : une version inventée pour l'essai, vérifiée et en attente.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-nexuswave-light.png" alt="Le thème clair de la marque, avec des données simulées." width="70%">
</p>

<p align="center"><em>Le thème clair de la marque, avec des données simulées.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-forest.png" alt="Le thème Forest, avec des données simulées." width="70%">
</p>

<p align="center"><em>Le thème Forest, avec des données simulées.</em></p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Le thème sombre à contraste élevé, avec des données simulées." width="70%">
</p>

<p align="center"><em>Le thème sombre à contraste élevé, avec des données simulées.</em></p>

## État du projet

🟢 Fait et vérifié · 🟡 Fonctionne avec des limites connues · 🟠 Partiel ou non vérifié · 🔴 Pas fait

| Domaine | État | Signification |
|---|---|---|
| Logiciel | 🟠 | Écrit en partie : l'état de la chaîne audio, les alarmes, le jeton de lecture, les comptes et les mises à jour sont écrits et essayés seulement avec des tests et en simulation ; d'autres fonctions prévues ne sont pas écrites. |
| Tests | 🟠 | Tests automatiques avec des données synthétiques et des doublures ; ni matériel réel, ni vrai broker, ni navigateur. |
| Matériel | 🔴 | Rien n'a tourné sur du matériel réel. |
| Documentation | 🟠 | Huit README et premières notes ; elle grandira avec le code. |

## Périmètre prévu

- Vue d'ensemble des nœuds et de leur santé
- Configuration et commandes avec confirmation
- Huit langues et thèmes de couleur, clairs, sombres et à contraste élevé

## Architecture

<p align="center">
  <img src="images/architecture.svg" alt="NEXUSWAVE-STUDIO - Architecture" width="100%">
</p>

Parties principales: Overview, Node list, API client.

## Structure du dépôt

<p align="center">
  <img src="images/repository-structure.svg" alt="NEXUSWAVE-STUDIO - Structure du dépôt" width="100%">
</p>

## Démarrage

Clonez le dépôt puis lancez le contrôle et les tests (Python 3.11 ou plus récent ; les autres outils dépendent du langage du dépôt) :

```bash
git clone https://github.com/JuanenRac/NEXUSWAVE-STUDIO.git
cd NEXUSWAVE-STUDIO
python tools/nexuswave_ci_validate.py
python tools/nexuswave_project_tool.py build-test .
```

## Règles de base

- Rien ici n'est validé sur du matériel réel ; les résultats viennent de documents, de tests ou de simulateurs.
- Les protections critiques sont physiques ou dans un contrôleur indépendant ; aucun rôle ni commande ne les annule, et chaque nœud reste autonome.
- Au banc, utilisez une charge fictive ou aucun étage RF et respectez la loi de votre pays.

## Dépôts liés

**NEXUSWAVE** est composé de dépôts indépendants. Chacun a sa version, ses tests et son README ; voici toute la famille :

* **[NEXUSWAVE-DOCS](https://github.com/JuanenRac/NEXUSWAVE-DOCS)** - Documentation, marque et générateur de README de NEXUSWAVE
* **[NEXUSWAVE-CORE](https://github.com/JuanenRac/NEXUSWAVE-CORE)** - Contrats, modèles et schémas partagés de NEXUSWAVE
* **[NEXUSWAVE-API](https://github.com/JuanenRac/NEXUSWAVE-API)** - Contrat HTTP, WebSocket et MQTT versionné de NEXUSWAVE
* **[NEXUSWAVE-SDK](https://github.com/JuanenRac/NEXUSWAVE-SDK)** - Bibliothèques clientes de l'API NEXUSWAVE
* **[NEXUSWAVE-TEST](https://github.com/JuanenRac/NEXUSWAVE-TEST)** - Simulateurs, vecteurs de conformité et bancs de NEXUSWAVE
* **[NEXUSWAVE-AUDIO-DSP](https://github.com/JuanenRac/NEXUSWAVE-AUDIO-DSP)** - Algorithmes DSP réutilisables et moteurs MPX et RDS
* **[NEXUSWAVE-FIRMWARE](https://github.com/JuanenRac/NEXUSWAVE-FIRMWARE)** - Logiciel embarqué commun des nœuds NEXUSWAVE
* **[NEXUSWAVE-NODE-IP-MPX](https://github.com/JuanenRac/NEXUSWAVE-NODE-IP-MPX)** - Audio IP vers MPX stéréo et RDS
* **[NEXUSWAVE-NODE-RDS](https://github.com/JuanenRac/NEXUSWAVE-NODE-RDS)** - Nœud de génération RDS
* **[NEXUSWAVE-NODE-AUDIO-PROCESSOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-AUDIO-PROCESSOR)** - Nœud de traitement audio et de redondance des sources
* **[NEXUSWAVE-NODE-MONITOR](https://github.com/JuanenRac/NEXUSWAVE-NODE-MONITOR)** - Moniteur et analyseur audio, MPX et RDS
* **[NEXUSWAVE-NODE-TRANSMITTER-CONTROL](https://github.com/JuanenRac/NEXUSWAVE-NODE-TRANSMITTER-CONTROL)** - Télémétrie, alarmes et contrôle autorisé d'émetteurs
* **[NEXUSWAVE-SERVER](https://github.com/JuanenRac/NEXUSWAVE-SERVER)** - Serveur d'API de NEXUSWAVE
* **[NEXUSWAVE-NETWORK](https://github.com/JuanenRac/NEXUSWAVE-NETWORK)** - Transport, découverte et communication sécurisée
* **[NEXUSWAVE-MONITORING](https://github.com/JuanenRac/NEXUSWAVE-MONITORING)** - Service de télémétrie et d'alarmes du serveur
* **[NEXUSWAVE-UI](https://github.com/JuanenRac/NEXUSWAVE-UI)** - Composants web partagés et règles de design
* **NEXUSWAVE-STUDIO** (ce dépôt) - Console web de NEXUSWAVE
* **[NEXUSWAVE-HMI-LOCAL](https://github.com/JuanenRac/NEXUSWAVE-HMI-LOCAL)** - Écran tactile local d'exploitation
* **[NEXUSWAVE-HARDWARE](https://github.com/JuanenRac/NEXUSWAVE-HARDWARE)** - Électronique, mécanique et chaîne MPX analogique
* **[NEXUSWAVE-TOOLS](https://github.com/JuanenRac/NEXUSWAVE-TOOLS)** - Utilitaires de test, de diagnostic et de maintenance
* **[NEXUSWAVE-UPDATER](https://github.com/JuanenRac/NEXUSWAVE-UPDATER)** - Installe et met à jour NEXUSWAVE sur un ordinateur
* **[NEXUSWAVE-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-ANDROID)** - Exploitation et supervision à distance sur Android
* **[NEXUSWAVE-IOS](https://github.com/JuanenRac/NEXUSWAVE-IOS)** - Exploitation et supervision à distance sur iPhone
* **[NEXUSWAVE-WATCH-ANDROID](https://github.com/JuanenRac/NEXUSWAVE-WATCH-ANDROID)** - État et alarmes sur une montre Wear OS

## 👤 Auteur

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## Licence

GPL-3.0-or-later. Voir [LICENSE](LICENSE). Vérifiez les licences du code tiers avant de le réutiliser.
