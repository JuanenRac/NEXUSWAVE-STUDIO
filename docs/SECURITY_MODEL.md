# Security model

Studio only talks to its own origin, which forwards to the server. A server can ask for a read token (`NEXUSWAVE_READ_TOKEN`): Studio then asks the person for it, keeps it only in the memory of the page (not in storage, the address or the build) and sends it as a bearer header to its own origin; reloading the page asks again. The only thing kept in the storage of the browser is the name of the chosen colour theme. A token that the server refuses is dropped at once. Without HTTPS it travels unencrypted, and a read token is not a user login: do not expose Studio outside a trusted network.

An account signs in from the accounts panel. The session token, like the typed tokens, is kept in the memory of the page only: reloading signs out. Passwords are sent to the server and never kept; without HTTPS they travel in clear.
