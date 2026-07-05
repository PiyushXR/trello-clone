# Trello Clone — Backend API

A production-grade REST + real-time API for a Trello-style task/project management tool, built with Node.js, Express, MongoDB (Mongoose), JWT auth, and Socket.io.

## Tech Stack

- **Runtime**: Node.js 18+, Express.js
- **Database**: MongoDB + Mongoose ODM
- **Auth**: JWT (access + refresh tokens, rotation), bcrypt password hashing
- **Realtime**: Socket.io (JWT-authenticated sockets)
- **Validation**: Zod
- **Email**: Nodemailer (SMTP)
- **Security**: Helmet, CORS, express-mongo-sanitize, xss-clean, express-rate-limit
- **Logging**: Morgan

## Getting Started

```bash
cp .env.example .env     # fill in your MongoDB URI, JWT secrets, SMTP creds
npm install
npm run dev               # nodemon, auto-reload
# or
npm start                 # production
npm run seed               # seed demo data (demo@trelloclone.com / Password123)
```

The API listens on `http://localhost:5000` by default. Health check: `GET /api/v1/health`.

## Folder Structure

```
src/
├── config/          # Environment loading & validation (env.js)
├── constants/        # HTTP status codes, roles, socket event names, enums
├── controllers/      # Thin HTTP layer — parses req, calls services, shapes response
├── database/         # Mongoose connection + seed script
├── middleware/        # auth, role, validation, error handling, 404
├── models/           # Mongoose schemas (User, Workspace, Board, Column, Task, Notification, RefreshToken)
├── routes/           # Express routers, one per resource + index aggregator
├── services/         # Business logic & data access — the "real" application layer
├── sockets/           # Socket.io server setup + event handlers
├── utils/             # ApiError, ApiResponse, asyncHandler, token utils, email
├── validators/         # Zod schemas per resource
├── app.js             # Express app: middleware pipeline + route mounting
└── server.js           # HTTP server bootstrap, Socket.io attach, graceful shutdown
```

### Why this structure (Clean Architecture / MVC)

- **Routes** only wire HTTP verbs/paths to middleware and controllers — no logic.
- **Controllers** are a thin adapter layer: extract `req` data, call a **service**, wrap the result in `ApiResponse`. They never touch Mongoose directly.
- **Services** hold all business logic and are the only layer that talks to **models**. This keeps logic testable and reusable (e.g. from a future CLI, cron job, or GraphQL layer) without duplicating it in controllers.
- **Models** are pure Mongoose schemas with only schema-level concerns (hooks, virtuals, indexes, instance methods like `comparePassword`).
- **Validators** (Zod) define the shape of valid requests per route and are applied via the generic `validate` middleware — invalid requests never reach a controller.
- **Middleware** centralizes cross-cutting concerns: `authenticate` (JWT verification), `restrictTo` (RBAC), `validate` (Zod), and the global `errorHandler` (translates any thrown error — ApiError, Mongoose CastError/ValidationError, JWT errors — into one consistent JSON shape).
- **Utils** hold small, dependency-free helpers reused across layers: `ApiError`/`ApiResponse` for consistent envelopes, `asyncHandler` to eliminate try/catch boilerplate, `tokenUtils` for JWT + secure random tokens, `sendEmail` for Nodemailer.

## Authentication Flow

- **Register / Login** → returns a short-lived **access token** (JWT, 15m, in the JSON body — the frontend keeps it in memory) and a long-lived **refresh token** (JWT, 7d, set as an **httpOnly cookie** scoped to `/api/v1/auth`).
- **Refresh rotation**: `POST /api/v1/auth/refresh-token` reads the refresh cookie, validates it against a hashed copy stored in MongoDB (`RefreshToken` collection), **revokes it**, and issues a brand-new pair. This means a stolen refresh token can only be used once before rotation invalidates it.
- **Logout** revokes the current refresh token; **Logout All Devices** revokes every refresh token issued to the user (also triggered automatically on password change/reset).
- **Forgot/Reset Password**: a cryptographically random token is emailed to the user; only its SHA-256 hash is stored in the DB with a 10-minute expiry, mirroring the refresh-token-hashing pattern so raw secrets never sit in the database.
- **Role middleware** (`restrictTo('Admin')`) is available for user-level roles; workspace/board access additionally enforces **workspace membership + workspace-level roles** (owner/admin/member) inside the service layer.

## Realtime (Socket.io)

Sockets authenticate during the handshake using the same JWT access token (`socket.handshake.auth.token`). Clients join board-scoped rooms (`board:<id>`) via the `board:join` event; REST controllers emit `task:created`, `task:updated`, `task:moved`, `task:deleted`, `column:created/updated/deleted`, and comment/notification events into that room after each successful DB write, so every connected client sees changes instantly without polling.

## REST API Overview

All routes are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <accessToken>`.

| Resource | Routes |
|---|---|
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh-token`, `POST /auth/logout`, `POST /auth/logout-all`, `GET /auth/me`, `POST /auth/forgot-password`, `PATCH /auth/reset-password/:token`, `PATCH /auth/change-password` |
| **Users** | `GET /users/me`, `PATCH /users/me`, `GET /users/search?email=`, `DELETE /users/me` |
| **Workspaces** | `POST /workspaces`, `GET /workspaces`, `GET /workspaces/:id`, `PATCH /workspaces/:id`, `DELETE /workspaces/:id`, `POST /workspaces/:id/members`, `DELETE /workspaces/:id/members/:memberId` |
| **Boards** | `POST /boards`, `GET /boards/workspace/:workspaceId`, `GET /boards/:id`, `GET /boards/:id/full` (board + columns + tasks in one call), `PATCH /boards/:id`, `DELETE /boards/:id`, `POST /boards/:id/members` |
| **Columns** | `POST /columns`, `GET /columns/board/:boardId`, `PATCH /columns/:id`, `DELETE /columns/:id`, `PATCH /columns/reorder` |
| **Tasks** | `POST /tasks`, `GET /tasks/column/:columnId`, `GET /tasks/:id`, `PATCH /tasks/:id`, `DELETE /tasks/:id`, `PATCH /tasks/:id/move` (drag-and-drop), `PATCH /tasks/reorder`, `POST /tasks/:id/comments`, `DELETE /tasks/:id/comments/:commentId` |
| **Notifications** | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`, `DELETE /notifications/:id` |

Every response follows the shape:
```json
{ "success": true, "statusCode": 200, "message": "...", "data": { ... } }
```
Errors follow:
```json
{ "success": false, "statusCode": 400, "message": "Validation failed", "errors": [{ "field": "email", "message": "Invalid email address" }] }
```

## Node.js Best Practices Implemented

- Global error handler + custom `ApiError` class + `asyncHandler` wrapper (no repetitive try/catch)
- Zod request validation on every mutating route
- Helmet, CORS (credentialed, origin-locked to `CLIENT_URL`), rate limiting (global + stricter on `/auth`)
- `express-mongo-sanitize` + `xss-clean` against NoSQL injection / XSS
- Environment variables centralized and validated in `config/env.js`; app refuses to boot in production without required secrets
- Morgan logging (dev format locally, combined format in production)
- JWT access + refresh tokens with **rotation and DB-backed revocation** (not just stateless JWT trust)
- Role middleware (`Admin`/`Member`) plus workspace-level RBAC (owner/admin/member)
- Single Responsibility Principle: routes → controllers → services → models, each with one job
- Consistent HTTP status codes via `constants/httpStatus.js`
- Graceful shutdown on `SIGTERM`/`SIGINT` (drains in-flight requests before exit) + safety nets for unhandled rejections/exceptions
