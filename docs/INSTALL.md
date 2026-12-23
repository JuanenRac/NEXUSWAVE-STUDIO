# Installation

## With the server, on a Linux machine

The installer of NEXUSWAVE-SERVER (`docs/DEPLOY.md` there) installs both from their release packages.

## As a container

```bash
docker build -t nexuswave-studio .
docker run -p 127.0.0.1:8080:80 -e NEXUSWAVE_SERVER_UPSTREAM=server:18190 nexuswave-studio
```

The container speaks plain HTTP. The server has to be reachable from it under that name. No CI job builds this image.

## For development

```bash
npm ci
npm run dev
```

It listens on `http://127.0.0.1:5188` and forwards `/api` to `http://127.0.0.1:18190`.
