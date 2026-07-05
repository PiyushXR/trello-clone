import { History } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatDate';
import Avatar from '../ui/Avatar';

const ActivityTimeline = ({ activity = [] }) => {
  if (activity.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-8 text-center text-ink-300">
        <History size={22} />
        <p className="text-sm">No activity yet</p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {activity.map((entry) => (
        <li key={entry._id} className="flex gap-2.5">
          <Avatar user={entry.user} size="xs" />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink-600">
              <span className="font-medium text-ink-800">{entry.user?.name}</span>{' '}
              {entry.action}
            </p>
            <p className="text-xs text-ink-300">{formatRelativeTime(entry.createdAt)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default ActivityTimeline;
