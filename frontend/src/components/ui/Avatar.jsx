import { getInitials, stringToColor } from '../../utils/helpers';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-lg',
};

/**
 * Renders a user's avatar image, or a deterministic-colored initials
 * badge when no avatar URL is set.
 */
const Avatar = ({ user, size = 'sm', className = '', ring = false }) => {
  const sizeClass = SIZES[size] || SIZES.sm;
  const ringClass = ring ? 'ring-2 ring-paper-50' : '';

  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name || 'User avatar'}
        className={`${sizeClass} ${ringClass} rounded-full object-cover shrink-0 ${className}`}
      />
    );
  }

  const bg = stringToColor(user?.name || user?.email || '?');

  return (
    <div
      className={`${sizeClass} ${ringClass} rounded-full flex items-center justify-center shrink-0 font-display font-semibold text-white ${className}`}
      style={{ backgroundColor: bg }}
      title={user?.name}
    >
      {getInitials(user?.name || user?.email || '?')}
    </div>
  );
};

export default Avatar;
