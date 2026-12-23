# Khusus staging. Production tetap berjalan tanpa Docker.
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Nilai ditanam saat build. .env repo sengaja tidak ikut karena bisa menunjuk production.
ARG REACT_APP_API_BASE_URL
ARG REACT_APP_BASE_URL
ARG REACT_APP_VERSION
ARG REACT_APP_FIREBASE_API_KEY
ARG REACT_APP_FIREBASE_PROJECT_ID
ARG REACT_APP_FIREBASE_MESSAGING_SENDER_ID
ARG REACT_APP_FIREBASE_APP_ID
ARG REACT_APP_FIREBASE_VAPID_KEY
RUN test -n "$REACT_APP_API_BASE_URL" && GENERATE_SOURCEMAP=false npm run build

FROM caddy:2-alpine
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/build /srv
