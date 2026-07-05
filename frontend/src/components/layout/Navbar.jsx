import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import Avatar from '../ui/Avatar';
import NotificationBell from '../notifications/NotificationBell';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useClickOutside(menuRef, () => setIsMenuOpen(false), isMenuOpen);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-paper-300 bg-paper-50 px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="btn-icon md:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu size={20} />
        </button>
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-700 text-amber-400 font-display font-bold text-sm">
            B
          </div>
          <span className="hidden font-display text-lg font-semibold text-ink-800 sm:block">
            Boardwalk
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-1.5">
        <NotificationBell />

        <div className="relative ml-1" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 hover:bg-ink-50"
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <Avatar user={user} size="sm" />
            <span className="hidden text-sm font-medium text-ink-700 md:block">{user?.name}</span>
            <ChevronDown size={14} className="hidden text-ink-300 md:block" />
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute right-0 z-40 mt-2 w-52 rounded-xl border border-paper-300 bg-paper-50 py-1.5 shadow-pop animate-scale-in origin-top-right"
            >
              <div className="px-3 py-2 border-b border-paper-200 mb-1">
                <p className="truncate text-sm font-medium text-ink-800">{user?.name}</p>
                <p className="truncate text-xs text-ink-300">{user?.email}</p>
              </div>
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-ink-600 hover:bg-paper-100"
                role="menuitem"
              >
                <User size={15} /> Profile
              </Link>
              <Link
                to="/profile#settings"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-sm text-ink-600 hover:bg-paper-100"
                role="menuitem"
              >
                <Settings size={15} /> Settings
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-coral-500 hover:bg-coral-50"
                role="menuitem"
              >
                <LogOut size={15} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
