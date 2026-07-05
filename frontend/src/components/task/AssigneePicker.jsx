import { X } from 'lucide-react';
import UserSearchInput from '../search/UserSearchInput';
import Avatar from '../ui/Avatar';

/**
 * Lets the user search for and assign one or more users to a task.
 * `assignees` holds full user objects (not just IDs) so avatars/names
 * render without an extra fetch; the parent form converts to IDs on submit.
 */
const AssigneePicker = ({ assignees = [], onChange }) => {
  const handleSelect = (user) => {
    if (assignees.some((a) => a._id === user._id)) return;
    onChange([...assignees, user]);
  };

  const handleRemove = (userId) => {
    onChange(assignees.filter((a) => a._id !== userId));
  };

  return (
    <div className="flex flex-col gap-2">
      <UserSearchInput
        onSelect={handleSelect}
        placeholder="Assign a teammate…"
        excludeIds={assignees.map((a) => a._id)}
      />
      {assignees.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {assignees.map((assignee) => (
            <span
              key={assignee._id}
              className="flex items-center gap-1.5 rounded-full bg-ink-50 py-1 pl-1 pr-2 text-xs font-medium text-ink-600"
            >
              <Avatar user={assignee} size="xs" />
              {assignee.name}
              <button
                type="button"
                onClick={() => handleRemove(assignee._id)}
                className="text-ink-300 hover:text-coral-500"
                aria-label={`Unassign ${assignee.name}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssigneePicker;
