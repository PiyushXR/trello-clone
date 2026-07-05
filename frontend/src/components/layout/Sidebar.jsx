import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Plus, X, Briefcase } from 'lucide-react';

/**
 * Primary navigation sidebar. Renders workspaces passed down from
 * the Layout (which owns the fetch so both Sidebar and pages can
 * share the same workspace list without redundant requests).
 */
const Sidebar = ({ workspaces, isOpen, onClose, onCreateWorkspace }) => {
  const linkBase =
    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors truncate';
  const linkActive = 'bg-ink-600 text-paper-50';
  const linkInactive = 'text-ink-200 hover:bg-ink-600/60 hover:text-paper-50';

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink-900/40 md:hidden"
          onClick={onClose}
          role="presentation"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-ink-700 transition-transform duration-200 md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-4 md:hidden">
          <span className="font-display text-lg font-semibold text-paper-50">Boardwalk</span>
          <button type="button" onClick={onClose} className="btn-icon text-paper-200" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <NavLink
            to="/dashboard"
            end
            className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive} mb-4`}
          >
            <LayoutDashboard size={17} />
            Dashboard
          </NavLink>

          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-ink-300">
              Workspaces
            </span>
            <button
              type="button"
              onClick={onCreateWorkspace}
              className="text-ink-300 hover:text-amber-400"
              aria-label="Create workspace"
            >
              <Plus size={15} />
            </button>
          </div>

          <div className="flex flex-col gap-0.5">
            {workspaces.length === 0 ? (
              <p className="px-3 py-2 text-xs text-ink-300">No workspaces yet</p>
            ) : (
              workspaces.map((workspace) => (
                <NavLink
                  key={workspace._id}
                  to={`/workspaces/${workspace._id}`}
                  className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
                >
                  <Briefcase size={16} className="shrink-0" />
                  <span className="truncate">{workspace.title}</span>
                </NavLink>
              ))
            )}
          </div>
        </nav>

        <div className="border-t border-ink-600 p-3">
          <button type="button" onClick={onCreateWorkspace} className="btn-accent w-full">
            <Plus size={16} /> New workspace
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
