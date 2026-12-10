# syntax=docker/dockerfile:1

FROM node:22.18-alpine AS base
WORKDIR /workspace

# Development stage (used by VS Code DevContainer & local hot-reload)
FROM base AS dev
RUN apk add --no-cache git curl
ENV NODE_ENV=development
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
EXPOSE 5173 4000
CMD ["npm", "run", "dev:all"]

# Full dependencies stage for compiling and bundling
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# Build stage (type-check frontend + backend, bundle Vite SPA)
FROM deps AS build
COPY . .
RUN npm run build

# Production-only dependencies (excludes Vitest, mongodb-memory-server, types, etc.)
FROM base AS prod-deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# Hardened production runtime (non-root user, native Node 22 TS execution, healthcheck)
FROM base AS runner
ENV NODE_ENV=production
ENV PORT=4000

COPY --from=prod-deps --chown=node:node /workspace/node_modules ./node_modules
COPY --from=build --chown=node:node /workspace/dist ./dist
COPY --from=build --chown=node:node /workspace/server ./server
COPY --from=build --chown=node:node /workspace/src/data ./src/data
COPY --chown=node:node package.json ./

USER node
EXPOSE 4000

HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:4000/api/health').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server/index.ts"]
