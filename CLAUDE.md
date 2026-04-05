# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important: Next.js Version Warning

This project uses **Next.js 16.2.1**, which is a newer version with breaking changes — APIs, conventions, and file structure may differ from training data. Read the relevant guide in `apps/web/node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.

## Commands

All commands should be run from the repo root unless noted.

```bash
# Install dependencies
npm install

# Run web app (port 3000)
cd apps/web && npm run dev

# Run WebSocket server (port 4000)
cd apps/ws && node index.ts   # or via ts-node/tsx

# Build web app
cd apps/web && npm run build

# Lint web app
cd apps/web && npm run lint
```

There are no test scripts configured in this repo.

## Architecture Overview

This is an **npm workspaces monorepo**:

```
apps/web      — Next.js frontend (App Router)
apps/ws       — Express + Socket.IO WebSocket server
packages/db   — Mongoose models + MongoDB connection (@packages/db)
packages/redis — Redis client, pub/sub, and cache utilities (@packages/redis)
```

The root `.env` file is loaded by both apps at startup (`apps/ws/index.ts` via dotenv, `apps/web/next.config.ts` via dotenv).

## Key Patterns

### Authentication
- JWTs signed with `jose`, stored as HTTP-only cookies (7-day expiry)
- `apps/web/proxy.ts` is the Next.js middleware that guards `/chat` and `/profile` routes
- Password hashing via `bcryptjs` in auth API routes

### Real-time Messaging Flow
1. Client emits `chat:join` → server creates/finds chat in MongoDB, joins socket room
2. Client emits `message:send` → server saves to MongoDB, **publishes to Redis** on `chat:message` channel
3. Redis subscriber in `apps/ws` broadcasts to all clients in the room via Socket.IO

WebSocket events are registered in `apps/ws/events/events.ts` using a handler registration pattern. Add new events there.

### Frontend State
- **React Context** (`features/chat/context/ChatContext.tsx`) holds the socket instance, active chatId, and messages
- **React Query** is used for all REST data fetching (contacts, message history); provider is at `app/react-query-client.tsx`
- Features are domain-organized under `features/{auth,chat,contact}/` with `services/` and `hooks/` subdirectories

### Redis Caching
Cache key patterns (defined in `packages/redis/redisCache.ts`):
- `chat:{chatId}:messages` — message list per chat
- `contacts:{ownerId}` — contact list per user
- `contact:{ownerId}:{userId}` — individual contact lookup

Caches are invalidated on write (new message, add/delete contact).

### Database Models
Defined in `packages/db/models/`: `User`, `Chat`, `Message`, `Contact`. Contact uses a compound unique index on `(owner, user)`. Message has an index on `chat`.
