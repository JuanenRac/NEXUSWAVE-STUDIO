# NEXUSWAVE-STUDIO static web build. Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>. GPL-3.0-or-later.
FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY index.html tsconfig.json vite.config.ts ./
COPY src ./src
COPY public ./public
RUN npm run build

FROM nginx:1.29-alpine
ENV NEXUSWAVE_SERVER_UPSTREAM=server:18190 NEXUSWAVE_LISTEN=80 NEXUSWAVE_PROXY_SOURCE=off NGINX_ENVSUBST_FILTER=NEXUSWAVE_
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY nginx/security_headers.conf /etc/nginx/snippets/security_headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=4s --retries=3 CMD case "$NEXUSWAVE_LISTEN" in *:*) at="$NEXUSWAVE_LISTEN" ;; *) at="127.0.0.1:$NEXUSWAVE_LISTEN" ;; esac; wget -qO- "http://$at/healthz" >/dev/null || exit 1
