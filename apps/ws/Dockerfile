# Dependencies stage
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/
COPY apps/ws/package.json ./apps/ws/
COPY packages/db/package.json ./packages/db/
COPY packages/redis/package.json ./packages/redis/

RUN npm ci --omit=dev

# Runner stage
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs \
 && adduser --system --uid 1001 wsuser

# tsx is needed to execute TypeScript directly (no compile step configured)
RUN npm install -g tsx

COPY --from=deps /app/node_modules ./node_modules
COPY apps/ws/ ./apps/ws/
COPY packages/db/ ./packages/db/
COPY packages/redis/ ./packages/redis/

USER wsuser

EXPOSE 4000
ENV PORT=4000

CMD ["tsx", "apps/ws/index.ts"]
