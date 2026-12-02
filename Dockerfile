FROM node:22-alpine AS base
WORKDIR /workspace

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /workspace
ENV NODE_ENV=production
COPY --from=deps /workspace/node_modules ./node_modules
COPY --from=build /workspace/dist ./dist
COPY --from=build /workspace/server ./server
COPY --from=build /workspace/src/data ./src/data
COPY package.json tsconfig.json tsconfig.server.json ./
EXPOSE 4000
CMD ["npx", "tsx", "server/index.ts"]
