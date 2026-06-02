# Trading Backend (NestJS test task)

NestJS + MongoDB backend skeleton with cookie-based JWT auth, role-based access
control, default-admin seeding, Symbols CRUD, Socket.IO subscriptions, and
Binance price forwarding.

## Stack
NestJS 11 · Mongoose 8 · MongoDB 7 · Socket.IO 4 · Swagger · Docker Compose ·
`node:22-bookworm-slim`

---

## Run with Docker (recommended)
```bash
cp .env.example .env       # recommended; docker-compose also loads defaults
docker compose up --build
```
- API: http://localhost:3000
- Swagger: http://localhost:3000/docs
- A default admin is seeded on first boot.

## Run locally (without Docker)
You need a MongoDB running on localhost.
```bash
npm install
# edit .env: MONGO_URI=mongodb://localhost:27017/trading
npm run start:dev
```

## Default admin
Created automatically by the seeder (idempotent) from `.env`:
- email: `ADMIN_EMAIL` (default `admin@example.com`)
- password: `ADMIN_PASSWORD` (default `Admin12345!`)

Re-run seeding manually any time:
```bash
npm run seed
```

---

## What works in this skeleton
- Config via `.env` (validated with Joi)
- Mongoose connection
- `User` schema + roles (`client`, `admin`)
- **Auth**: `POST /login`, `PUT /refresh`, `PUT /logout`
  - access + refresh JWT stored in **httpOnly cookies**
  - refresh-token rotation (hashed in DB)
- **Admin**: `POST /admin/create`, `PUT /admin/disable-socket/:id`, `DELETE /admin/remove/:id`
  - admin-only via role guard
  - `POST /admin/clients/all` returns paginated clients: `{ data, total, page, count, lastPage }`
  - `PUT /admin/enable-socket/:id` restores socket access for a client
  - client socket disable emits an event and drops live sockets
- **Symbols**: `POST /symbols`, `GET /symbols/:id`, `PUT /symbols/:id`, `DELETE /symbols/:id`, `POST /symbols/all`
  - admin-only CRUD for `{ name, public, price, providerSymbol }`
  - paginated `/all` response: `{ data, total, page, count, lastPage }`
- **Client**: `GET /client/me`, `GET /client/symbols`
  - client-only profile and public symbols list
  - public symbols hide internal Binance `providerSymbol`
  - Socket.IO auth via `access_token` cookie
  - socket events: `subscribe` / `unsubscribe` with `{ name }`, receives `price`
- **Health**: `GET /health`
  - public endpoint with API and MongoDB status
- **BinanceProvider**:
  - connects to Binance Spot WebSocket streams with `@binance/connector-typescript`
  - subscribes existing DB symbols on bootstrap and new symbols on create
  - maps `providerSymbol` ticks to client-facing symbol `name` and emits socket prices
  - re-subscribes tracked streams after provider reconnect
- Global `JwtAuthGuard` + `RolesGuard`, `@Public()` / `@Roles()` / `@CurrentUser()`
- `ValidationPipe`, `ParseObjectIdPipe`, global HTTP logging interceptor
- Default-admin seeder + standalone `npm run seed`
- Swagger with cookie auth
- Non-mutating local checks: `npm run build`, `npm run lint`, `npm run format:check`

## What is still planned
- Swagger/manual polish and deeper runtime testing with live Binance + Socket.IO clients.

---

## Project structure
```
src/
  main.ts                      app bootstrap (cookies, CORS, Swagger, ValidationPipe)
  app.module.ts                module wiring + global guards
  config/                      configuration + Joi env validation
  database/                    Mongoose connection
  common/
    enums/                     Role
    decorators/                @Roles, @Public, @CurrentUser
    guards/                    JwtAuthGuard, RolesGuard
    dto/                       shared request/response DTOs
    pipes/                     ParseObjectIdPipe
    interceptors/              global HTTP logging
    utils/                     shared helpers
  seeds/                       default-admin seeder + seed.ts entrypoint
  events/                      TickEvent contract
  modules/
    users/                     User schema + service
    auth/                      root login/logout/refresh, JWT strategies, guards
    admin/                     admin-only client management
    symbols/                   Symbol CRUD + pagination
    client/                    /me, /symbols + ClientGateway subscriptions
    binance-provider/          Binance WS provider + price forwarding
    health/                    public API/Mongo health check
```

## Commit plan
1. chore: bootstrap NestJS project + tooling
2. chore: docker + compose + env config + mongoose connection
3. feat: common layer (enums, decorators, guards, pipes, interceptors)
4. feat: users schema + roles
5. feat: auth — jwt access/refresh in httpOnly cookies
6. feat: seed default admin
7. feat: symbols CRUD + paginated POST /symbols/all
8. feat: admin module — create / remove client
9. feat: client module — /me, /symbols
10. feat: socket.io gateway — handshake auth + subscribe/unsubscribe
11. feat: admin disable-socket (force-drop client connection)
12. feat: binance provider — WS stream + price forwarding to clients
13. docs: swagger polish + README

Core task modules are implemented; remaining work is docs polish and live
end-to-end verification.
