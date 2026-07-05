# Boardwalk — Full-Stack Trello Clone

A production-grade task and project management application — boards, columns, drag-and-drop tasks, real-time collaboration, and email notifications — built end-to-end with the MERN stack plus Socket.io.

> **Monorepo layout:** this repository contains two independently deployable projects — [`backend/`](./backend) (Node.js/Express/MongoDB API) and [`frontend/`](./frontend) (React/Vite SPA). Each has its own `README.md` with a deep-dive into its folder structure; this root README covers the system as a whole.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Folder Structure](#folder-structure)
5. [Tech Stack](#tech-stack)
6. [API Endpoints](#api-endpoints)
7. [Installation](#installation)
8. [Deployment Guide](#deployment-guide)
9. [Testing](#testing)
10. [Screenshots](#screenshots)
11. [Future Improvements](#future-improvements)

---

## Project Overview

Boardwalk lets teams organize work the way Trello does: **workspaces** contain **boards**, boards contain **columns**, and columns contain **tasks** that can be dragged between columns, assigned to teammates, labeled, prioritized, due-dated, and discussed via comments. Every change — a task moving columns, a new comment, a teammate joining — propagates to everyone else looking at the same board in real time over Socket.io, and important events (assignment, comments, due dates, password resets, role changes) also trigger transactional emails via Nodemailer.

The project is built to the standard of a real product, not a tutorial: JWT auth with refresh-token rotation, role-based access control at both the application and workspace level, rate limiting and input sanitization against common web attacks, paginated/filterable/sortable list endpoints, structured logging, graceful shutdown, and a documented deployment path to Render + Vercel + MongoDB Atlas.

## Features

**Authentication & Authorization**
- Register, login, logout, logout-everywhere
- JWT access tokens (in-memory on the client) + httpOnly-cookie refresh tokens with **rotation and DB-backed revocation**
- Forgot/reset password via emailed, single-use, time-limited tokens
- Change password (invalidates all other sessions)
- Application-level roles (`Admin` / `Member`) and workspace-level roles (`owner` / `admin` / `member`)

**Workspaces, Boards, Columns, Tasks**
- Full CRUD on workspaces, boards, columns, and tasks
- Drag-and-drop task reordering within and across columns, persisted via a single optimized endpoint
- Task metadata: description, due date, priority, colored labels, multiple assignees, attachments schema, comments, and a full activity timeline
- Board-wide task search with filtering (priority, assignee, label, completion, due-date range) sorting, and pagination

**Real-Time Collaboration (Socket.io)**
- Authenticated socket connections (JWT handshake) joined to per-board rooms, with server-side membership verification before a socket may join a board's room
- Live task create/update/delete/move and column create/update/delete/reorder events
- Live in-app notification delivery to a user's personal room

**Notifications**
- In-app notification center (paginated, unread count, mark-as-read / mark-all-as-read)
- Email notifications via Nodemailer for: **task assignment**, **comments on assigned/created tasks**, **due-date reminders** (via a scheduled cron job), **password reset**, and **role changes**

**Security**
- Helmet (secure headers), CORS locked to the configured frontend origin, HPP protection
- express-rate-limit (global + a stricter limiter on auth endpoints)
- NoSQL-injection prevention (`express-mongo-sanitize`) and XSS sanitization (custom middleware using the actively-maintained `xss` package)
- Zod schema validation on every mutating request (body, params, and query)

**Performance**
- Pagination, search, filtering, and sorting on list endpoints (workspaces, boards, tasks, admin user list, notifications)
- Compound MongoDB indexes tailored to actual query patterns (e.g. `{ columnId, order }`, `{ dueDate, isCompleted, dueDateReminderSentAt }`, text index on task title/description)
- `.lean()` on read-only queries to skip Mongoose document hydration overhead; `gzip` response compression
- Optimized queries: no redundant re-fetches, targeted `.select()` projections, bulk writes for reordering operations

**Operations**
- Structured logging via Winston (console in dev, JSON in prod, rotating error/combined log files) with HTTP access logs piped through the same pipeline via Morgan
- Graceful shutdown on `SIGTERM`/`SIGINT`: drains in-flight HTTP requests, closes the Socket.io server, then closes the MongoDB connection before exiting
- Health check endpoint for uptime monitors / Render's health checks

## Architecture

```
┌──────────────────┐        HTTPS (REST + WebSocket)        ┌────────────────────┐
│                  │ ───────────────────────────────────────▶ │                    │
│  React SPA        │                                          │  Express API        │
│  (Vercel)         │ ◀─────────────────────────────────────── │  + Socket.io         │
│                  │        JSON responses / socket events    │  (Render)            │
└──────────────────┘                                          └─────────┬──────────┘
                                                                          │
                                                       Mongoose ODM       │
                                                                          ▼
                                                                ┌────────────────────┐
                                                                │  MongoDB Atlas       │
                                                                └────────────────────┘
                                                                          ▲
                                                                          │ SMTP
                                                                ┌────────────────────┐
                                                                │  Nodemailer / SMTP    │
                                                                │  (transactional email) │
                                                                └────────────────────┘
```

The backend follows a layered **Clean Architecture / MVC** style:

```
Routes  →  Validators (Zod)  →  Middleware (auth/role)  →  Controllers  →  Services  →  Models
```

- **Routes** only wire HTTP verb + path → validation → middleware → controller. No business logic.
- **Controllers** are thin HTTP adapters: parse `req`, call a service, wrap the result in a consistent `ApiResponse` envelope, optionally emit a Socket.io event.
- **Services** own all business logic and are the only layer that talks to Mongoose models — this is where authorization checks, notification orchestration, and query building live.
- **Models** are pure Mongoose schemas (hooks, virtuals, indexes, instance methods).

The frontend mirrors this separation: `api/` (HTTP calls) → `context/` (state management via React Context) → `components/` + `pages/` (presentation).

## Folder Structure

```
trello-clone/
├── backend/
│   ├── src/
│   │   ├── config/        # env loader/validator
│   │   ├── constants/      # roles, HTTP codes, socket events, enums
│   │   ├── models/          # User, Workspace, Board, Column, Task, Notification, RefreshToken
│   │   ├── validators/       # Zod schemas per resource
│   │   ├── middleware/        # auth, role, validate, sanitize, error, notFound
│   │   ├── services/           # business logic (the "real" application layer)
│   │   ├── controllers/         # thin HTTP layer
│   │   ├── routes/               # Express routers
│   │   ├── sockets/               # Socket.io server + event handlers
│   │   ├── jobs/                   # cron jobs (due-date reminders)
│   │   ├── database/                # connection + seed script
│   │   ├── utils/                    # ApiError, ApiResponse, asyncHandler, logger, email, tokens
│   │   ├── app.js / server.js
│   ├── render.yaml            # Render deployment blueprint
│   └── README.md               # backend-specific deep dive
├── frontend/
│   ├── src/
│   │   ├── api/               # Axios instance + one module per resource
│   │   ├── context/             # Auth, Toast, Socket, Workspace, Board contexts
│   │   ├── hooks/                 # useDebounce, useClickOutside, useNotifications
│   │   ├── components/              # layout / ui / common / notifications / search / workspace / board / task
│   │   ├── pages/                     # one component per route
│   │   ├── routes/                     # lazy-loaded route table
│   │   └── App.jsx / main.jsx
│   ├── vercel.json             # Vercel SPA rewrite config
│   └── README.md               # frontend-specific deep dive
├── postman_collection.json    # Full Postman collection (all endpoints)
├── postman_environment.json    # Postman environment variables
└── README.md                   # you are here
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, React Hook Form, React DnD, Axios, socket.io-client |
| Backend | Node.js, Express.js, MongoDB, Mongoose |
| Auth | JWT (access + refresh), bcrypt |
| Realtime | Socket.io |
| Email | Nodemailer (SMTP) |
| Validation | Zod |
| Scheduling | node-cron |
| Logging | Winston + Morgan |
| Security | Helmet, express-rate-limit, express-mongo-sanitize, hpp, custom XSS sanitizer |
| Deployment | Render (API), Vercel (SPA), MongoDB Atlas (database) |

## API Endpoints

All routes are prefixed with `/api/v1`. Protected routes require `Authorization: Bearer <accessToken>`. Full request/response examples are in [`postman_collection.json`](./postman_collection.json).

<details>
<summary><strong>Auth</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in, receive access token + refresh cookie |
| POST | `/auth/refresh-token` | Rotate refresh token, issue new access token |
| POST | `/auth/logout` | Revoke current refresh token |
| POST | `/auth/logout-all` | Revoke all refresh tokens for the user |
| GET | `/auth/me` | Get the current authenticated user |
| POST | `/auth/forgot-password` | Email a password reset link |
| PATCH | `/auth/reset-password/:token` | Reset password using the emailed token |
| PATCH | `/auth/change-password` | Change password while logged in |

</details>

<details>
<summary><strong>Users</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| GET | `/users/me` | Get my profile |
| PATCH | `/users/me` | Update my profile (name, avatar) |
| GET | `/users/search?email=` | Search users by email (for assigning/inviting) |
| DELETE | `/users/me` | Deactivate my account |
| GET | `/users` | **[Admin]** Paginated/searchable/sortable user directory |
| PATCH | `/users/:id/role` | **[Admin]** Change a user's role (emails the user) |

</details>

<details>
<summary><strong>Workspaces</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/workspaces` | Create a workspace |
| GET | `/workspaces?search=&sortBy=&order=&page=&limit=` | List my workspaces |
| GET | `/workspaces/:id` | Get a workspace |
| PATCH | `/workspaces/:id` | Update a workspace |
| DELETE | `/workspaces/:id` | Delete a workspace (owner only) |
| POST | `/workspaces/:id/members` | Add a member by email |
| DELETE | `/workspaces/:id/members/:memberId` | Remove a member |

</details>

<details>
<summary><strong>Boards</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/boards` | Create a board |
| GET | `/boards/workspace/:workspaceId?search=&sortBy=&order=&page=&limit=` | List boards in a workspace |
| GET | `/boards/:id` | Get a board |
| GET | `/boards/:id/full` | Get a board with all columns + tasks (powers the kanban view) |
| PATCH | `/boards/:id` | Update a board |
| DELETE | `/boards/:id` | Delete a board (creator only) |
| POST | `/boards/:id/members` | Add a board member by email |

</details>

<details>
<summary><strong>Columns</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/columns` | Create a column |
| GET | `/columns/board/:boardId` | List columns for a board |
| PATCH | `/columns/:id` | Rename / update a column |
| PATCH | `/columns/reorder` | Persist a column drag-and-drop reorder |
| DELETE | `/columns/:id` | Delete a column (and its tasks) |

</details>

<details>
<summary><strong>Tasks</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create a task |
| GET | `/tasks/column/:columnId` | List tasks in a column (ordered, for the board view) |
| GET | `/tasks/board/:boardId/search?search=&priority=&assignedTo=&isCompleted=&labelName=&dueBefore=&dueAfter=&sortBy=&order=&page=&limit=` | Board-wide search/filter/sort/paginate |
| GET | `/tasks/:id` | Get a task (with comments + activity) |
| PATCH | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |
| PATCH | `/tasks/:id/move` | Persist a drag-and-drop move between/within columns |
| PATCH | `/tasks/reorder` | Persist a reorder within a single column |
| POST | `/tasks/:id/comments` | Add a comment (notifies assignees + creator) |
| DELETE | `/tasks/:id/comments/:commentId` | Delete your own comment |

</details>

<details>
<summary><strong>Notifications</strong></summary>

| Method | Endpoint | Description |
|---|---|---|
| GET | `/notifications?page=&limit=&unreadOnly=` | List my notifications |
| PATCH | `/notifications/:id/read` | Mark one as read |
| PATCH | `/notifications/read-all` | Mark all as read |
| DELETE | `/notifications/:id` | Delete a notification |

</details>

## Installation

### Prerequisites
- Node.js 18+
- A MongoDB instance (local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- An SMTP account for sending email (Gmail App Password, SendGrid, Mailtrap for testing, etc.)

### 1. Clone and install

```bash
git clone <your-fork-url> trello-clone
cd trello-clone

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

```bash
# backend/.env
cd backend
cp .env.example .env
# then edit .env — at minimum set MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET,
# SMTP_HOST/SMTP_USER/SMTP_PASS, and CLIENT_URL

# frontend/.env
cd ../frontend
cp .env.example .env
# defaults already point at http://localhost:5000
```

### 3. Run both projects

```bash
# terminal 1
cd backend && npm run dev

# terminal 2
cd frontend && npm run dev
```

The API runs at `http://localhost:5000`, the frontend at `http://localhost:5173`.

### 4. (Optional) Seed demo data

```bash
cd backend && npm run seed
```

Creates a demo user (`demo@trelloclone.com` / `Password123`), a workspace, a board, and a few tasks.

## Deployment Guide

### MongoDB Atlas
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Add a database user and a network access rule (or `0.0.0.0/0` for simplicity, tightened to Render's IPs for production-grade setups).
3. Copy the connection string into `MONGO_URI`.

### Backend on Render
1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint** and point it at the repo — it will read [`backend/render.yaml`](./backend/render.yaml) automatically. Alternatively, create a **Web Service** manually with:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
   - **Health check path**: `/api/v1/health`
3. Set the environment variables flagged `sync: false` in `render.yaml` in the Render dashboard (`MONGO_URI`, `CLIENT_URL`, `SMTP_*`, `EMAIL_FROM`). Render can auto-generate `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` for you.
4. Deploy. Confirm `https://<your-service>.onrender.com/api/v1/health` returns `200`.

### Frontend on Vercel
1. Import the repo into Vercel, setting **Root Directory** to `frontend`.
2. Vercel auto-detects Vite; [`frontend/vercel.json`](./frontend/vercel.json) adds the SPA rewrite (`/* → /index.html`) so client-side routes don't 404 on refresh.
3. Set environment variables in the Vercel dashboard:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api/v1`
   - `VITE_SOCKET_URL=https://<your-render-service>.onrender.com`
4. Deploy. Update the backend's `CLIENT_URL` env var to your production Vercel URL (needed for CORS and for links inside emails) and redeploy the backend.

### Post-deploy checklist
- [ ] `CLIENT_URL` on the backend matches the deployed frontend origin exactly (CORS + cookie `sameSite` behavior depend on it)
- [ ] Frontend env vars point at the deployed backend, not `localhost`
- [ ] SMTP credentials are valid — send yourself a test password-reset email
- [ ] MongoDB Atlas network access allows Render's outbound IPs (or `0.0.0.0/0`)

## Testing

A full [Postman collection](./postman_collection.json) and matching [environment file](./postman_environment.json) are included, covering every endpoint in this document with example bodies and `pm.test` scripts that auto-populate `{{accessToken}}`, `{{workspaceId}}`, `{{boardId}}`, etc. as you work through the flow (register → login → create workspace → create board → create column → create task).

**To use it:**
1. Import both files into Postman.
2. Select the "Trello Clone - Local" environment.
3. Run **Auth → Register**, then **Auth → Login** (this auto-saves your access token).
4. Work top-to-bottom through Workspaces → Boards → Columns → Tasks — each "Create" request auto-saves the new resource's ID for the requests below it.

> Automated unit/integration tests (Jest + Supertest for the API, React Testing Library for the frontend) are not yet included — see [Future Improvements](#future-improvements).

## Screenshots

> _Add screenshots or a short demo GIF here once deployed — e.g._
> - `docs/screenshots/dashboard.png` — Dashboard / workspace list
> - `docs/screenshots/board.png` — Kanban board with drag-and-drop
> - `docs/screenshots/task-modal.png` — Task detail panel (comments, activity, assignees)
> - `docs/screenshots/notifications.png` — Notification center

## Future Improvements

- Automated test suites: Jest + Supertest for backend services/controllers, React Testing Library + Vitest for frontend components
- Multi-origin CORS support for Vercel preview-deployment URLs (currently a single `CLIENT_URL`)
- Redis-backed Socket.io adapter for horizontal scaling across multiple backend instances
- File upload support for task attachments (currently schema-ready but no upload endpoint — would add S3/Cloudinary)
- Board/task activity digest emails (daily/weekly summary) in addition to instant notifications
- Soft-delete + audit log for destructive actions (board/workspace deletion)
- Optimistic UI conflict resolution for simultaneous edits to the same task
- API versioning strategy beyond the current `/api/v1` prefix as the surface grows
