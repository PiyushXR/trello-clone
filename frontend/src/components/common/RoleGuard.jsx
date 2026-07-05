import { useAuth } from '../../context/AuthContext';

/**
 * Conditionally renders children based on the current user's
 * application-level role (Admin/Member). Purely a UI-layer guard —
 * the backend remains the source of truth for authorization.
 *
 * Usage: <RoleGuard allow={['Admin']}><button>Delete</button></RoleGuard>
 */
const RoleGuard = ({ allow = [], children, fallback = null }) => {
  const { user } = useAuth();

  if (!user) return fallback;
  if (!allow.includes(user.role)) return fallback;

  return children;
};

export default RoleGuard;
