import { Outlet } from 'react-router-dom';

/**
 * Split-panel layout for auth pages: a branded panel on desktop and
 * the form content area shared by Login/Register/ForgotPassword.
 */
const AuthLayout = () => (
  <div className="flex min-h-screen bg-paper-100">
    <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-ink-700 p-10 lg:flex">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-ink-800 font-display font-bold">
          B
        </div>
        <span className="font-display text-xl font-semibold text-paper-50">Boardwalk</span>
      </div>

      <div className="relative z-10 max-w-md">
        <h1 className="font-display text-3xl font-semibold leading-tight text-paper-50">
          Every task, pinned exactly where your team can see it.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-ink-200">
          Boards, columns, and cards for teams who'd rather ship than sit in status meetings.
          Drag a card, assign a teammate, and watch it update everywhere — instantly.
        </p>
      </div>

      {/* Decorative stacked index cards echoing the app's card metaphor */}
      <div className="absolute -bottom-16 -right-16 h-64 w-64 rotate-12 rounded-2xl border border-ink-500/40 bg-ink-600/40" />
      <div className="absolute -bottom-10 -right-24 h-64 w-64 rotate-6 rounded-2xl border border-ink-500/30 bg-ink-600/20" />

      <p className="relative z-10 text-xs text-ink-300">© {new Date().getFullYear()} Boardwalk</p>
    </div>

    <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
      <div className="w-full max-w-sm">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
