# Security model

Studio only talks to its own origin, which forwards to the server. A server can ask for a read token (`NEXUSWAVE_READ_TOKEN`): Studio then asks the person for it, keeps it only in the memory of the page (not in storage, the address or the build) and sends it as a bearer header to its own origin; reloading the page asks again. The only things kept in the storage of the browser are the names of the chosen colour theme and language. A token that the server refuses is dropped at once. Without HTTPS it travels unencrypted, and a read token is not a user login: do not expose Studio outside a trusted network.

An account signs in from the accounts panel. The session token, like the typed tokens, is kept in the memory of the page only: reloading signs out. Passwords are sent to the server and never kept; without HTTPS they travel in clear.

## Node orders

The panel offers to restart a node to an administrator or a technician only; an operator identifies nodes and stops a transmitter. The server decides: it refuses an operator that asks for a restart.

## System panel

The log and the diagnostics file are read with the token of an administrator or technician and stay in the page until it is closed; a download is made in the browser. The diagnostics file is cleaned by the server. The restart button appears only when the server has restarting switched on, and asks first.

## Second factor in the page

The QR code of a new secret is made in the browser; the secret is sent to no other service. The secret and the recovery codes stay only in the memory of the page and are dropped when the person confirms, signs out or closes it. A recovery code goes in the same field as the code of the application at sign in and works once.
