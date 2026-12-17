# syntax=docker/dockerfile:1.7
#
# Многоэтапная сборка Next.js в режиме `output: "standalone"`:
#   deps    — зависимости по lock-файлу (слой кешируется, пока не менялся package-lock.json)
#   builder — `next build` (пререндер страниц ходит в jsonplaceholder, нужен доступ в сеть)
#   runner  — только .next/standalone + статика, без исходников и devDependencies
#
#   docker build -t placeholder-press .
#   docker run --rm -p 3000:3000 placeholder-press

ARG NODE_VERSION=24-alpine

# ---------- deps ----------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
# Нужна некоторым нативным модулям на musl (см. официальный пример Next.js).
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
    npm ci --no-audit --no-fund

# ---------- builder ----------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Можно указать другой экземпляр API (например, локальный json-server) на этапе сборки.
ARG JSONPLACEHOLDER_URL
ENV JSONPLACEHOLDER_URL=${JSONPLACEHOLDER_URL}
RUN mkdir -p public && npm run build

# ---------- runner ----------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

# В образе node уже есть непривилегированный пользователь `node` (uid 1000).
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + process.env.PORT + '/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
