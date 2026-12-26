# Installation

## With the server, on a Linux machine

The installer of NEXUSWAVE-SERVER (`docs/DEPLOY.md` there) installs both from their release packages.

## As a container

```bash
docker build -t nexuswave-studio .
docker run -p 127.0.0.1:8080:80 -e NEXUSWAVE_SERVER_UPSTREAM=server:18190 nexuswave-studio
```

The container speaks plain HTTP. The server has to be reachable from it under that name. No CI job builds this image.

nginx passes `Host` on as the client sent it, port included, and puts the address of the connection in `X-Real-IP`, replacing whatever the client sent there.

### The address of each client

Set up as above, the server does not believe that header: every client has the address of the container, so they share one count of failed sign ins and one of them can lock the others out. NEXUSWAVE-SERVER only accepts a loopback address in `NEXUSWAVE_TRUSTED_PROXY`, so the two containers have to share their network, and nginx has to connect from the address named there:

```bash
docker run -d --name nexuswave-server -p 127.0.0.1:8080:8080 -e NEXUSWAVE_TRUSTED_PROXY=127.0.0.2 -e NEXUSWAVE_REQUIRE_LOGIN=1 nexuswave-server
docker run -d --network container:nexuswave-server -e NEXUSWAVE_LISTEN=8080 -e NEXUSWAVE_SERVER_UPSTREAM=127.0.0.1:18190 -e NEXUSWAVE_PROXY_SOURCE=127.0.0.2 nexuswave-studio
```

The port of Studio is published by the container of the server, and `NEXUSWAVE_LISTEN` is that port inside. Data folders and tokens of the server are set as its own documentation says. With host networking on Linux the same three settings work against a server on the machine, with `NEXUSWAVE_LISTEN=127.0.0.1:8080`.

The address nginx sees is the one Docker hands it. Docker Desktop, rootless Docker and another proxy in front replace the address of the client with their own, and then those clients share a count again. This setup has not been run with Docker by the project.

## Updating the machine and the nodes

The Updates page shows two things besides the server and Studio, both off until the machine or the server switches them on:

- The Debian packages of the machine (`NEXUSWAVE_MAINT_SYSTEM` of the maintenance helper of NEXUSWAVE-SERVER). An upgrade installs exactly the list that was seen; it never changes the release of Debian and never restarts.
- Firmware for the nodes (`NEXUSWAVE_NODE_FIRMWARE` and its public key, see `docs/NODE_FIRMWARE.md` of NEXUSWAVE-SERVER). The image and its `.sig.json` are verified by the server. The send asks for the certificate of the node in PEM and its SHA-256; the address, the certificate and the panel password are not kept. The nginx of the container takes images up to 8 MiB.

## For development

```bash
npm ci
npm run dev
```

It listens on `http://127.0.0.1:5188` and forwards `/api` to `http://127.0.0.1:18190`.
