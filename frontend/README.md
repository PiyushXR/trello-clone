# Boardwalk — Trello Clone Frontend

A production-grade React frontend for the Trello Clone task/project management API, built with Vite, Tailwind CSS, React Router, React Hook Form, React DnD, Axios, and Socket.io-client.

## Tech Stack

- **Build tool**: Vite
- **UI**: React 18, Tailwind CSS (custom design tokens)
- **Routing**: React Router v6 (with lazy-loaded, code-split pages)
- **Forms**: React Hook Form
- **Drag & Drop**: React DnD (HTML5 backend)
- **HTTP**: Axios (single instance with auto token refresh)
- **Realtime**: socket.io-client
- **Icons**: lucide-react
- **State management**: React Context API (Auth, Toast, Socket, Workspace, Board)

## Getting Started

```bash
cp .env.example .env      # point VITE_API_BASE_URL / VITE_SOCKET_URL at your backend
npm install
npm run dev                # http://localhost:5173
npm run build               # production build to dist/
npm run preview              # preview the production build locally
```

This frontend expects the backend from the companion project to be running (default `http://localhost:5000`).

## Folder Structure

```
src/
├── api/               # One Axios module per REST resource + the shared axios instance
├── components/
│   ├── layout/         # Navbar, Sidebar, Layout (authenticated shell), AuthLayout
│   ├── ui/              # Generic, app-agnostic primitives: Modal, Drawer, Avatar, Badge, Spinner, ConfirmDialog, EmptyState, FormField
│   ├── common/          # ProtectedRoute, GuestRoute, RoleGuard, ErrorBoundary, ToastContainer
│   ├── notifications/    # NotificationBell (dropdown + unread badge)
│   ├── search/           # SearchBar (client-side filter), UserSearchInput (server-side user lookup)
│   ├── workspace/         # WorkspaceCard, CreateWorkspaceModal
│   ├── board/              # BoardCard, Column, CreateBoardModal, DragDropArea (DndProvider host)
│   └── task/                # TaskCard, TaskModal (Drawer), TaskDetailPanel (shared edit UI), CreateTaskModal, PrioritySelect, LabelPicker, AssigneePicker, CommentSection, ActivityTimeline
├── context/            # AuthContext, ToastContext, SocketContext, WorkspaceContext, BoardContext
├── hooks/              # useDebounce, useClickOutside, useNotifications
├── pages/              # One component per route (see Pages below)
├── routes/             # AppRoutes.jsx — the route table with lazy imports
├── utils/              # constants, date formatting, error/avatar helpers
├── App.jsx             # Composes all providers + router
├── main.jsx            # ReactDOM entry point
└── index.css           # Tailwind layers + design-system utility classes
```

### Why this structure

- **`api/`** isolates every backend call behind a typed-by-convention function (`workspaceApi.create(...)`), so components never construct URLs or headers themselves. `axiosInstance.js` is the only file that knows about token refresh, base URLs, and auth headers.
- **`context/`** is the app's state management layer (per the Context API requirement). Each context has a single responsibility:
  - `AuthContext` — current user, login/register/logout, silent-refresh-on-boot.
  - `ToastContext` — global toast queue, consumed by `ToastContainer`.
  - `SocketContext` — the single Socket.io connection, authenticated with the in-memory access token, plus board room join/leave helpers.
  - `WorkspaceContext` — the sidebar's workspace list, shared between the Sidebar and Dashboard/Workspace pages so it's fetched once.
  - `BoardContext` — scoped per-board (mounted by `BoardProvider` inside `BoardDetails`), owns columns + nested tasks, optimistic drag-and-drop state, and realtime sync via socket events.
- **`components/ui/`** contains zero business logic — these are the Lego bricks (Modal, Drawer, Avatar…) reused across every feature area.
- **`components/task/TaskDetailPanel.jsx`** is intentionally the single place task-editing logic lives; both `TaskModal` (the board's slide-over Drawer) and the standalone `TaskDetails` page render it, so there's exactly one implementation of "edit a task" to maintain.
- **`pages/`** are route-level containers that fetch data and compose components — kept thin, delegating rendering to `components/`.

## Pages (routes)

| Route | Page | Notes |
|---|---|---|
| `/login` | Login | Guest-only |
| `/register` | Register | Guest-only |
| `/forgot-password` | ForgotPassword | Guest-only |
| `/reset-password/:token` | ResetPassword | Guest-only, linked from the reset email |
| `/dashboard` | Dashboard | Protected — lists the user's workspaces |
| `/workspaces/:id` | Workspace | Protected — boards list + member management |
| `/boards/:id` | BoardDetails | Protected — the kanban board (columns, drag-and-drop tasks) |
| `/tasks/:id` | TaskDetails | Protected — standalone deep-link view of a single task |
| `/profile` | Profile | Protected — profile info, password change, logout-all, deactivate |
| `*` | NotFound | 404 |

`ProtectedRoute` redirects unauthenticated users to `/login` (preserving the attempted URL for post-login redirect); `GuestRoute` redirects already-authenticated users away from the auth pages.

## Authentication Flow (frontend side)

- The **access token lives only in memory** (a module-level variable in `axiosInstance.js`) — never in `localStorage`/`sessionStorage`, to reduce XSS exposure.
- The **refresh token is an httpOnly cookie** set by the backend; the frontend never reads or stores it directly.
- On app boot, `AuthProvider` silently calls `POST /auth/refresh-token` (cookie sent automatically via `withCredentials`). Success re-hydrates the session without the user re-entering credentials; failure leaves them logged out.
- Axios's response interceptor catches any `401`, attempts exactly one silent refresh, retries the original request, and — if the refresh itself fails — clears auth state and lets `ProtectedRoute` redirect to `/login`. Concurrent 401s while a refresh is already in-flight are queued and replayed once the new token arrives, so a page with many simultaneous requests doesn't trigger multiple refresh calls.

## Drag and Drop

`DragDropArea` hosts a single `react-dnd` `DndProvider` (HTML5 backend) for the whole board. Each `TaskCard` is both a drag source and a drop target:
- **`hover`** reorders the dragged task in local state only (`moveTaskLocal`) so the UI feels instant with zero network chatter while dragging.
- **`end`** (once the drag completes) calls `persistTaskMove`, which sends a single `PATCH /tasks/:id/move` request with the task's final column and index.
- `Column` itself is also a drop target so dropping onto empty space in an empty column still works.
- If the persist call fails, the board is refetched from the server to guarantee consistency.

## Realtime Sync

`BoardProvider` joins a `board:<id>` Socket.io room on mount and listens for `task:created/updated/deleted/moved` and `column:created/updated/deleted/reordered` events, merging them into local state — so if two people have the same board open, both see changes as they happen, without polling.

## Role-Based UI

- `RoleGuard` conditionally renders UI based on the user's app-level role (`Admin`/`Member`) from `AuthContext`.
- Workspace-level permissions (owner/admin/member) are checked inline in the `Workspace` page against the workspace's `members` array, since that role is scoped to a specific workspace rather than global to the user.

## Toast Notifications & Error Handling

`getErrorMessage()` (in `utils/helpers.js`) normalizes any Axios error — validation errors, network failures, or generic 500s — into a single human-readable string, which every API call site feeds into `toast.error(...)`. This keeps error handling consistent without every component re-implementing Axios error parsing.

## Code Splitting

Every page in `routes/AppRoutes.jsx` is loaded via `React.lazy()` and wrapped in a single `Suspense` boundary, so the initial bundle only includes the auth pages and shell — `BoardDetails`, `Profile`, etc. are fetched on demand. `vite.config.js` additionally splits `react-vendor` and `dnd-vendor` into their own cacheable chunks.

## Responsive Design

- The sidebar collapses to an off-canvas drawer below the `md` breakpoint, toggled from the Navbar's hamburger button.
- Board columns scroll horizontally on small screens rather than wrapping.
- All modals/drawers use fluid widths (`max-w-*` with `w-full`) so they work down to narrow mobile viewports.
