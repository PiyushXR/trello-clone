import { PRIORITY_META, TASK_PRIORITY } from '../../utils/constants';

const PrioritySelect = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {Object.values(TASK_PRIORITY).map((priority) => {
      const meta = PRIORITY_META[priority];
      const isActive = value === priority;
      return (
        <button
          key={priority}
          type="button"
          onClick={() => onChange(priority)}
          className={`badge border transition-colors ${
            isActive
              ? `${meta.bg} ${meta.color} border-current`
              : 'border-paper-300 text-ink-400 hover:border-ink-300'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </button>
      );
    })}
  </div>
);

export default PrioritySelect;
