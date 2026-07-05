import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { LABEL_COLORS } from '../../utils/constants';

/**
 * Lets the user attach a small set of colored labels to a task.
 * Labels are stored as free-form { name, color } pairs on the task
 * itself (matching the backend's embedded labels array).
 */
const LabelPicker = ({ labels = [], onChange }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState(LABEL_COLORS[0].value);

  const handleAdd = () => {
    if (!name.trim()) return;
    onChange([...labels, { name: name.trim(), color }]);
    setName('');
    setColor(LABEL_COLORS[0].value);
    setIsAdding(false);
  };

  const handleRemove = (index) => {
    onChange(labels.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-1.5">
        {labels.map((label, index) => (
          <span
            key={index}
            className="badge text-white"
            style={{ backgroundColor: label.color }}
          >
            {label.name}
            <button
              type="button"
              onClick={() => handleRemove(index)}
              className="ml-0.5 hover:opacity-70"
              aria-label={`Remove ${label.name} label`}
            >
              <X size={11} />
            </button>
          </span>
        ))}

        {!isAdding && (
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="badge border border-dashed border-paper-300 text-ink-400 hover:border-ink-300"
          >
            <Plus size={12} /> Add label
          </button>
        )}
      </div>

      {isAdding && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-paper-300 bg-paper-100 p-2.5">
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd())}
            placeholder="Label name"
            className="input-field flex-1 min-w-[120px] py-1.5"
          />
          <div className="flex gap-1">
            {LABEL_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setColor(c.value)}
                className={`h-6 w-6 rounded-full transition-transform ${
                  color === c.value ? 'ring-2 ring-ink-500 ring-offset-1' : ''
                }`}
                style={{ backgroundColor: c.value }}
                aria-label={c.name}
              />
            ))}
          </div>
          <button type="button" onClick={handleAdd} className="btn-secondary py-1.5">
            Add
          </button>
          <button type="button" onClick={() => setIsAdding(false)} className="btn-ghost py-1.5">
            Cancel
          </button>
        </div>
      )}
    </div>
  );
};

export default LabelPicker;
