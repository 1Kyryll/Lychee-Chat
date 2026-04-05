# Lychee Chat

Real-time chat application built with Next.js and Socket.IO.

## Tech Stack

### Frontend
- **Next.js 16** (App Router, Server Components, Server Actions)
- **React 19**
- **Tailwind CSS 4**
- **Radix UI** (Dialog, Label, Slot)
- **Socket.IO Client** (real-time messaging)
- **jose** (JWT verification)
- **bcryptjs** (password hashing)

### Backend
- **Express 5** + **Socket.IO 4** (WebSocket server)
- **MongoDB** + **Mongoose 9** (database)
- **Redis** + **ioredis** (pub/sub, caching)

### Infrastructure
- **Docker** + **Docker Compose** (containerized deployment)
- **Nginx** (reverse proxy)

## Architecture

```
apps/web        Next.js frontend (port 3000)
apps/ws         Express + Socket.IO server (port 4000)
packages/db     Mongoose models + MongoDB connection
packages/redis  Redis client, pub/sub, and cache utilities
nginx/          Nginx reverse proxy configuration
```

Monorepo managed with **npm workspaces**.

### How it works

1. Authentication via JWTs stored as HTTP-only cookies
2. Client connects to Socket.IO for real-time messaging
3. Messages are saved to MongoDB and published to Redis
4. Redis pub/sub broadcasts messages to all connected clients in the room
5. Contact lists and message history are cached in Redis

## Running with Docker Compose

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Setup

1. Clone the repository:

```bash
git clone https://github.com/your-username/lychee-chat.git
cd lychee-chat
```

2. Create a `.env` file in the project root:

```env
DATABASE_URI=mongodb://MONGO_ROOT_USER:MONGO_ROOT_PASSWORD@mongo:27017/MONGO_DB?authSource=admin
REDIS_URL=redis://default:REDIS_PASSWORD@redis:6379
JWT_SECRET_KEY=your-secret-key

MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=password
MONGO_DB=lychee-chat

REDIS_PASSWORD=password
```

3. Build and start all services:

```bash
docker compose up --build
```

4. Open [http://localhost:8080](http://localhost:8080) in your browser.

### Services

| Service | Description |
|---------|-------------|
| **web** | Next.js frontend |
| **ws** | WebSocket server |
| **mongo** | MongoDB database |
| **redis** | Redis cache + pub/sub |
| **nginx** | Reverse proxy (exposed on port 8080) |

### Useful commands

```bash
# Start in detached mode
docker compose up -d --build

# View logs
docker compose logs -f

# Stop all services
docker compose down

# Stop and remove volumes (resets database)
docker compose down -v
```

## Local Development

```bash
# Install dependencies
npm install

# Start the Next.js dev server (port 3000)
cd apps/web && npm run dev

# Start the WebSocket server (port 4000)
cd apps/ws && node index.ts
```

Requires MongoDB and Redis running locally or via cloud services. Configure connection strings in `.env`.
