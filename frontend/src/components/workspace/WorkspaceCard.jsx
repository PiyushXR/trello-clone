import { Link } from 'react-router-dom';
import { Users, ArrowRight } from 'lucide-react';
import Avatar from '../ui/Avatar';

const WorkspaceCard = ({ workspace }) => {
  const memberCount = (workspace.members?.length || 0) + 1; // +1 for owner

  return (
    <Link
      to={`/workspaces/${workspace._id}`}
      className="index-card group flex flex-col gap-3 p-5"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink-700 font-display text-base font-semibold text-amber-400">
          {workspace.title.charAt(0).toUpperCase()}
        </div>
        <ArrowRight
          size={16}
          className="mt-2 text-ink-200 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-500"
        />
      </div>

      <div className="min-w-0">
        <h3 className="truncate font-display text-base font-semibold text-ink-800">
          {workspace.title}
        </h3>
        {workspace.description && (
          <p className="mt-0.5 line-clamp-2 text-sm text-ink-400">{workspace.description}</p>
        )}
      </div>

      <div className="mt-auto flex items-center gap-1.5 pt-2 text-xs text-ink-300">
        <Users size={13} />
        {memberCount} {memberCount === 1 ? 'member' : 'members'}
      </div>
    </Link>
  );
};

export default WorkspaceCard;
