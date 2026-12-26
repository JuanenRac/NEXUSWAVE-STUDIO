# Changelog

## [Unreleased]

- Updates page: the Debian packages of the machine can be looked for and upgraded, exactly the list that was seen and after typing `system`. No release of Debian is changed and nothing restarts. Shown as switched off unless the machine allows it. Eight languages, help and tests.
- Updates page: an administrator can send signed firmware to a node: upload the image and its signature, then give the node, its address, the SHA-256 and the certificate (PEM) of its panel and the panel password, and type the node name. Nothing of it is kept by the page. Off until the server switches it on. nginx of the container accepts images up to 8 MiB. Tried with the simulation of the server only, not with a board.
- Shared project tool: `ctest` runs with `--no-tests=error`, and the changelog is no longer merged with `merge=union`.
- RDS editor: a fifth profile, RDS2, shows everything of Complete and the RDS2 additional carriers, off and disabled because no node or server takes them yet; the other four profiles hide them. It is a view only: it grants nothing and switches nothing on. The power timetable keeps its four profiles. Eight languages, help and tests.
- The console opens with the animated NEXUSWAVE logo; a press or a key removes it at once, and it stands still for who asks for less motion.
- More drawing and less plain text: rings cut in parts (accounts by role, shares of the emission log, active alarms and their history, with a press to filter), a clock of the day in automation, the sources and the antenna in emission, the FM band as a dial (transmitter frequency, and the alternative frequencies of the RDS editor, added and removed by pressing), steps in the RDS editor and in updates, nodes and orders as cards, meters of the characters used and of the length of a new password.
- On and off are drawn as switches, profiles as cards with their level, notes as slim strips and what needs a sign in as a shield with a lock. Nothing was removed: the lists and fields are still there.
- Simulated data is now said once, by one discreet mark in a corner that every section shows. The badges, the banner of the transmitter, the notes and the suffixes that repeated it on cards, charts, lists and drawings are gone. Exports keep their column of simulated values. Eight languages and tests.

## [0.1.0] - Visual pages with signal path, gauges and network maps

- Path of the signal: a drawing from the audio input through processing, RDS and MPX to the transmitter, on the overview and on the audio chain page; choosing a stage opens its readings, and what is simulated is marked.
- Menu: each page has its icon on a tinted square, the alarms show how many are active, and on a phone the menu is a grid of icons.
- Overview and nodes: cards with an icon and a state colour, a ring gauge of the nodes online, and tiles that open their section.
- Network paths A and B and main and backup legs: drawn as maps; choosing a path shows its figures.
- Automation and power timetable: the week drawn as seven bars of 24 hours; choosing a block says what it is.
- Emission, silence and warning logs: a time strip, shares and event cards, with the table folded underneath.
- Transmitter, system and history storage: ring gauges, lamps and tiles with icons in place of lists of text.
- Alarms: counts by severity; history: each chart with its icon and its last value; help: one card for each topic.
- Screenshots: two new pictures (path of the signal and alarms), and the capture script fills the network paths and the transmitter with readings marked as simulated.
- Alarms: the emergency warning of an RDS node and the alarms of network audio (stream stopped, path A or B down) have their title and action in the eight languages in the console itself.
- Emergency warning log: a warning a node holds by itself says "the node itself" as who started and ended it, in the eight languages (with a server that writes it down).

## [0.0.9] - Network and notice panels and clearer pages

- Alarms: the console asks the server for the messages of the nodes in the language of the screen, and takes its title and action for a code the catalogue does not have yet (emergency warning, network audio stopped, network path A or B).
- Alarms: an administrator or technician chooses the language of the alarm messages on screens and apps that choose none; "as the nodes write them" from the factory. Eight languages.
- Overview: the nodes are cards with their state, when each was last heard, its last message and its active alarms; the ones that are offline or in alarm come first.
- Main and backup chain: the two legs side by side with the one in use marked and the health of each; reasons are said in the eight languages instead of as codes, also in the chain history.
- Audio chain: the readings of each node are grouped in audio, network and RDS, with lost packets and an acting limiter standing out.
- System: the panel is open on arrival for who may read it; the figures are tiles with the part of memory and disk used and a warm board marked, and the log is filtered by level and words.
- Alarm history: filtered by node and severity, all of it reachable and downloaded as CSV; the older form of the simulated mark is read too.
- Help and about is open when its area is chosen.
- Live RDS: the station language is chosen by its own name among 26, the main European ones included (with a server that offers them).
- Network paths: a panel with the playout time error and the two paths of each node (packets missed, difference), a warning while a path is silent and its switch; the history names the six readings.
- Reports by e-mail and Telegram: an administrator sets up the two channels of the server, both off from the factory, and sends a test; the password and the token have the eye and are never shown again.
- The alarms of the scheduled reports (`report_attention`, `report_failed`) and of one network path down have their title and action in the eight languages.
- Every password and token field has an eye that shows what is typed and hides it again; a test stops a secret field without one.
- RDS language identification code: chosen among all the codes of ETSI TS 101 756, with a search by name or code, instead of typed in hexadecimal. The languages of the screen stay eight.
- Screenshots of the README taken again from the current console: the sign-in screen, the new frame and level meters, emission, transmitter, system and help. All values in them are simulated.

## [0.0.8] - New sign-in, professional layout and smooth level meters

- Sign-in screen redone: a centred card with the logo, the account form first and the tokens of the server as second options. Eight languages.
- New frame: menu with the logo that can be folded (kept in the browser), name of the section in the top bar, a foot bar with host, link, version, simulation, user and clock, and a head on the overview. Eight languages.
- Level meters rebuilt: canvas instruments that move at the frame rate of the screen with real ballistics (VU needle and PPM bar), peak hold, clip lamp, scale in dBFS with zones, stereo. Without readings they show none and computed readings are marked as simulated. The VU needles can be switched off and the level of 0 VU chosen (-18 dBFS from the factory); both are kept in the browser. The same component in both Studios.
- Deviation, pilot and RDS on gauges with zones; the meters refresh every 250 ms.
- Audio chain figures shown as a strip of readouts and the account forms boxed with named fields.

## [0.0.7] - Pairing by QR and panel of traffic messages and emergency warnings

- A server switch lets operators start an emergency alarm or test too (changed by an administrator, off at the factory), with the same confirmation and record. Not checked against receivers.
- TypeScript is updated to 7.1.2 and the nginx base image of the container to 1.31.
- RDS editor, complete profile: traffic messages (TMC) and emergency warnings (EWS), both off, with the server switches, a test or an alarm that needs a confirmation, a notice on every area while it is on, its time limit (30 minutes unless changed) and the warning log in the emission area. In eight languages, with help. It needs a NEXUSWAVE-SERVER that has them; not checked against any receiver.

- System area: pairing a phone by QR (a code of one use and five minutes, with the address and the certificate fingerprint; no password) and the switch that lets the apps find the server on the local network. Both off from the factory, changed by an administrator; help in eight languages. It needs a NEXUSWAVE-SERVER with these routes; not tried with a phone.

## [0.0.6] - Transmitter area, RDS editor profiles and new RDS inputs

- Transmitter area and power timetable: a warning when a power was limited to the maximum of the node, and a node whose report is old no longer shows the power as held. Help in eight languages.
- RDS editor: the keys of the live inputs of the node are accepted and edited: the timetable the node follows and the "now playing" input from the Advanced profile; the UECP input, free groups and open data applications in the Complete one. All off from the factory, and written to a file only when used. A sequence of groups also accepts 5A to 9A, 12A and 13A when a free group of that type exists. The screen says that the UECP and "now playing" inputs have no password and warns, with any profile, while settings would open one. Eight languages and help. Checked against the parser of the RDS engine; not tried with a node or a receiver.
- Transmitter area: what the node of a transmitter reports (output power, setpoint, node maximum, frequency, interlock, mute, fault and the other readings), a power setpoint by hand with the answer of the node, what holds the power at 0 W and the settings the node needs (`power_control`, `max_power_w`, simulation). Simulated values are marked. Nothing switches RF on. It needs a NEXUSWAVE-SERVER with the orders to nodes; tried against a server with made-up node messages, not with a node.
- Power timetable: moved to the Transmitter area, with its switches to send the level to the node and to mute (both off until switched on), the last order with its answer and the reason of each change.
- Silence log in the Emission area: each silence a node reports with its start, end and duration, CSV download and the switch of its recording.
- Orders list the power setpoint orders, and the history charts the readings of a transmitter.
- README (eight languages): the sections on what the repository does today and the number of automated tests are up to date.
- CI: a push starts the workflows only on `main`, so a pull request is no longer checked twice.
- Power timetable of a transmitter in the Emission area, with four profiles, the level asked now, the next change and the week, in the eight languages. Simulation: no node takes a power order yet.
- RDS editor with four profiles (Basic, Intermediate, Advanced, Complete) chosen by each person: a lower one hides settings and keeps them. Names (PS) static, in turn, scrolling, word by word or in blocks, with an animated preview; presets saved by name; the parts the node cannot do yet shown disabled.
- Live texts of an RDS node from the Advanced profile: names and RadioTexts in turn with the time, the day and the frequency, data sources with a test button, a weekly timetable with exceptions, messages by the clock and a preview of any moment; each part with its switch, off until turned on. It needs NEXUSWAVE-SERVER with these routes.
- Emission page: what is on air, the switch to a reserve source on silence (off until it is switched on; moved here from the schedule editor) and the emission log with its duration, reason, simulated mark and CSV download, with its help, in the eight languages. It needs a NEXUSWAVE-SERVER with the emission log; today it fills only with the simulated automation. It never switches RF on.
- System area: how long the server keeps the history of readings, the most that fits on its disk and memory, and changing it (technician or administrator), with a confirmation before older readings are deleted. It needs a NEXUSWAVE-SERVER with that setting.
- History area: a range of 30 days.
- RDS editor: programme type name, extended country and language codes, long programme name, RadioText Plus (title and artist) and a sequence of group types, with the same rules as the RDS node and in the eight languages. They are written to the file and sent only when used, so a node with an older engine still accepts settings without them.
- RDS editor: a preview of what the typed settings say, with the title and artist marked in the RadioText, the groups that carry them and a warning for what a sequence leaves out. It is a drawing of the settings, not a reading of a receiver; no real node or receiver has been tried.
- RDS editor laid out in cards, and a silver finish on the bars and cards of the console.
- History area: says how long the server keeps the readings and how often it keeps a point.

## [0.0.5] - History area with charts and CSV download

- Level meters in the status and audio chain areas: peak and RMS of the input left and right in dBFS, and deviation, pilot and RDS of the composite, with green, amber and red zones, peak hold, silence and clipping marks. Only what the node reports is drawn: without readings the meter says there is no data, readings that stop coming are not shown as current, and computed values are marked as simulated. The chain is read twice a second while the meters are on screen (`meterRefreshMs` in `studio.config.json`). It needs a NEXUSWAVE-SERVER that knows the meters.
- History area: charts of the readings the server keeps of each node (telemetry and audio chain), with the lowest, mean and highest value over 15 minutes to 7 days, simulated values marked, a CSV download and its help, in the eight languages. It needs a NEXUSWAVE-SERVER that keeps the history. Tried with made-up and simulated readings only.

### Changed

- New layout of the console: a side menu with icons by area (monitoring, signal, system and, apart at the end, control), a top bar with the state of the server, the nodes online, the active alarms and a mark of simulated data, and one area at a time. Cards, tables, forms and empty states look the same everywhere. No function, permission or order changes.
- The console is dark until a theme is chosen (a system that asks for more contrast is still followed); the light theme and following the system remain in the selector.
- Orders to nodes are in a group of their own, and the form of a restart or a stop is framed as a warning.
- A value that nothing reports is shown as a dash.
- README (eight languages): pictures of the new layout and the number of automated tests.

### Added

- "At a glance", in the overview: nodes online, active alarms, the leg in use, the automation source and profile, and the level, clock drift, lost packets, peak limiter and RDS of each node of the chain, with the simulated values marked. With its own help, in the eight languages.
- README (eight languages): the History area and the number of automated tests.

## [0.0.4] - Built-in help, alarms with their reading and RDS editor

- README (eight languages): the number of automated tests counts the browser tests that the CI runs today.

- Help inside the console, in the eight languages: every section has its own help, the help panel gathers all the topics with a search, and a test fails if a panel has none.
- Alarms: the reading that raised one, the mark of simulated values, who acknowledged it and, in the history, how long it was active.
- Browser test of an alarm from end to end: NEXUSWAVE-MONITORING raises it on the server and Studio shows, acknowledges and clears it.
- CodeQL workflow: newer pinned version of the CodeQL action.
- README (eight languages): the number of automated tests is the one the CI runs.
- README (eight languages): the quick facts give the number of automated tests. The list of repositories includes NEXUSWAVE-IOS.
- README in eight languages (generated from NEXUSWAVE-DOCS): the RDS settings that travel from the server to the RDS node.

- RDS editor: a signed in operator, technician or administrator can send the settings to an RDS node, after choosing it and confirming; the answer of the node is listed with the node orders, in the eight languages. It needs a NEXUSWAVE-SERVER that has the route. Not tried with a real node.

### Changed

- Project manifest: `evidence` is now `simulator`, from `e2e/tests/monitoring.e2e.ts` (browser tests with simulated readings, workflow `e2e`). The maturity does not change; nothing has run on hardware.
- The project manifest and the texts of the README files (eight languages) describe what the repository does today in place of calling it a skeleton.
- README screenshots of the console taken again with the current panels.
- Node orders panel: an operator is no longer offered to restart a node; only an administrator or a technician is, as the server now requires. Identify and stopping the transmitter stay for the three roles.

### Fixed

- Browser tests make their throwaway passwords with the random generator of `node:crypto` instead of `Math.random`.

## [0.0.3] - Alarms, RDS editor, system and account panels

### Fixed

- Container: nginx passes `Host` with its port, so the event socket is no longer refused when Studio is published on a port other than 80.
- Container: nginx tells the server the address of each client in `X-Real-IP`, replacing what the client sent. With the new settings `NEXUSWAVE_PROXY_SOURCE` and `NEXUSWAVE_LISTEN` and a network shared with the server, `NEXUSWAVE_TRUSTED_PROXY` counts failed sign ins for each client (`docs/INSTALL.md`). Not run with Docker.

### Added

- Main and backup chain panel in the eight languages: selected leg, mode, locks, health of each leg, choice of a leg by hand, return to automatic, unlock and history. It only selects a leg and never switches RF on. Only the simulated chain of the server has something to show.
- Node orders panel in the eight languages: identify, restart and stop the transmitter for a signed in operator, technician or administrator, with a confirmation for the last two, and how the latest orders ended. Starting a transmitter is not offered. Not tried with a real node.

- Browser tests of Studio against NEXUSWAVE-SERVER as it is installed (HTTPS front, sign-in required, simulated chain, automation and updates): first administrator, sign-in, roles, password, second factor, backup and restore, updates, alarms, automation, RDS editor, system and help panels, themes, the eight languages and narrow and phone windows. They run in GitHub Actions (`e2e.yml`).

- Automation panel in the eight languages: selected source and profile and why, manual override, week calendar and single dates, editor of the schedule with silence fallback, and history. It only selects and never switches RF on. It needs the matching NEXUSWAVE-SERVER change with its simulation on, and has not been seen in a browser.

- Seeded tests feed random and damaged input to the readers of the answers of the server and of RDS files.

- The themes, the selectors of theme and language, the panels, the list of alarms and the online badge are now those of NEXUSWAVE-UI, copied into `src/ui/` by `tools/sync_ui.py` and checked by a test.
- Accessibility: the language selector names each language in itself, each panel is a region named by its title, the shapes of states are hidden from screen readers and the audit log can be scrolled with the keyboard. Alarms not acknowledged and most severe are shown first. Not tried with a screen reader.
- The pictures of the README are taken again from the running console with simulated data.

- README (eight languages): mention the RDS editor and the alarms panel, and say that neither has been seen in a browser.

- RDS editor in the eight languages: PI, static or scrolling programme name, RadioText, programme type, TP, TA, music/speech, decoder identification, clock time, alternative frequencies and other networks, with the same strict rules as NEXUSWAVE-NODE-RDS, a preview of the names a receiver is sent and the settings saved to and opened from a file. Nothing is sent to any node; not tried in a browser.
- Alarms panel: active alarms with their title and what to do in the eight languages, acknowledgement for a signed in administrator, technician or operator, and the latest changes. It needs the matching NEXUSWAVE-SERVER change and has not been seen in a browser.
- Documentation of architecture, installation, configuration and tests (`docs/`), with a test of the documented settings.

- System panel for an administrator or technician: health of the server, its log (view and download), a diagnostics file without secrets and, when the server allows it, a restart with confirmation. Help and about panel. Eight languages and tests. It needs the matching NEXUSWAVE-SERVER change and has not been seen in a browser.
### Changed

- Pictures of the accounts, the second factor (secrets covered), the updates and three themes, taken against the simulated server; the earlier pictures are taken again.
- README (eight languages): describe the accounts panel, the updates panel and the colour themes, and say what has not been tried in a browser.

- Second factor: a QR code of the new secret, drawn in the page without any service or new dependency, and recovery codes: shown once, their number left, new ones with the password, and accepted at sign in. Eight languages and tests; not tried with a real authenticator application or camera. The recovery codes need a NEXUSWAVE-SERVER that has them.
- The default port of NEXUSWAVE-SERVER is now 18190 (it was 18090, which another program of the same machine uses); the defaults and examples here follow.
- Accounts panel in the eight languages: sign in (with a second factor code when the account has one), change the password, turn the second factor on or off, and, by role, manage accounts, read the audit log and download or restore an encrypted backup. A signed in administrator or technician uses the update panel without typing the administrator token. It needs the matching NEXUSWAVE-SERVER change; not tried in a browser against it.
- Updates panel for the administrator: installed versions of the server and Studio, check of the newest GitHub release, upload of a signed package, installation after typing the program name, going back and the state of the job; texts in the eight languages. The administrator token is kept only in memory. nginx lets the package through. It needs the matching change of NEXUSWAVE-SERVER and has not been seen in a browser.
- Colour themes with a selector in the header: the brand theme (NEXUSWAVE: white, silver and blue) plus silver, ocean, forest, amber, violet, ruby and graphite, each dark and light, and two high contrast ones. "Follow the system" is the default and also answers the request of the system for more contrast. A test checks the contrast of every theme (WCAG AA; the high contrast ones AAA), and the states of the nodes and of the limiter have their own shape besides their colour. The choice is the only thing the page keeps in the storage of the browser; the read token stays in memory only. Texts in the eight languages. Only the brand theme has been seen, in a headless browser; the others have not.
- Studio works with a server that asks for a read token (`NEXUSWAVE_READ_TOKEN`): it shows a field for it when the server refuses a read, keeps it only in the memory of the page and sends it as a bearer header. A refused token is dropped at once, so it is not sent again, and a wrong token and too many wrong ones have their own texts in the eight languages. It has not been seen in a browser.
- Screenshots of the console in the eight READMEs, taken from the running software against the server with simulated data (dark, light and phone width). `tools/screenshots/capture.mjs` and the `Screenshots` workflow take them again.

### Fixed

- With a server that requires signing in, the first screen offers signing in; the read token is asked for only under "I have a read token" instead of being the first thing shown.
- The first account made with the administrator token is offered as administrator (it was offered as observer, which the server refuses).
- On a phone, wide contents such as the audit table no longer make the page wider than the screen.
- The page states its language to the browser and the chosen language is remembered.

## [0.0.2] - First release

- Manual build workflow (`.github/workflows/package-build.yml`): nexuswave-studio-<version>.tgz (dist, nginx, LICENSE), with `SHA256SUMS`, a build manifest and a build-provenance attestation. It signs and publishes nothing.

- Tests of the load states with fake answers and no network: an error status is a server error, a refused connection, a timeout or an abort is offline, bodies that are not JSON or not objects, error codes that are not text, values JSON cannot carry (not a number, infinity) and the inclusive limits of the chain fields; every state has its own text in the eight languages.

- The node overview and the audio chain view tell apart four states instead of two: loading (before the first answer), ready, server error (the server answered with an error) and offline (the server could not be reached), each with its own text in the eight languages. It has not been seen in a browser.

- Tests of limits and failures, deterministic and without network: refresh interval with non finite or negative values, nodes and chain readings at the edges of the contract (inclusive limits, not a number values, wrong types), the simulation flag, a failing network, bodies that are not JSON and the status kept in the typed error.

- README (eight languages) regenerated from the shared source: the overview now states the refresh interval read from a settings file and the typed API errors.
- The refresh interval of the console is read from `src/studio.config.json` (`refreshMs`, default 5000, and `minRefreshMs`, default 1000, under which it never goes) instead of being fixed in the code; a bad value falls back to the minimum.
- The client raises an `ApiError` with the HTTP status and the error code the server gave (`unknown` when there is none), as the SDK does, instead of a bare message. Tests without network cover both.

- READMEs regenerated from the shared source: the description now also mentions the audio chain view.
- Audio chain view: for each node of the chain it shows the level, the clock drift, the RTP received, lost and reordered counters, the state of the peak limiter (off, enabled but idle, or active) and the RDS PI and PS, read from `GET /api/v1/chain` every five seconds. Values the server simulates are labelled as simulated. Texts in the eight languages; tests cover reading the answer, dropping anything outside the contract, the limiter states, the loss share and the number formats. It has not been seen in a browser.
- The project manifest states its level of evidence (`evidence`: `none`, nothing has been shown to work on a bench or in use) and whether the repository depends on hardware (`hardware_bound`: `false`).

### Fixed

- The requests for the nodes and for the audio chain give up after 10 seconds (the same limit as the SYNWAVE Studio) instead of waiting for ever on a server that does not answer; covered by a test.

### Changed

- The banner has the same composition as in the sister ecosystem: the emblem on the left, the name, the group and the technologies.
- The name and e-mail of the author are now in the file headers and in an author section of the README in the eight languages.
- The shared validator requires `evidence` and `hardware_bound` in the project manifest.
- The workflows use the newer pinned versions of the actions they call.

## [0.0.1]

- Repository skeleton: manifest, documentation in eight languages, shared checks and CI.
- Web console to manage one or several nodes: first minimal structure with its tests.
