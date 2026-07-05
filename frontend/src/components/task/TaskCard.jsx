import { useRef } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import { MessageSquare, Paperclip, AlignLeft } from 'lucide-react';
import { DND_ITEM_TYPES, PRIORITY_META } from '../../utils/constants';
import { formatDate, getDueDateStatus, DUE_DATE_STYLES } from '../../utils/formatDate';
import { useBoard } from '../../context/BoardContext';
import Avatar from '../ui/Avatar';

const TaskCard = ({ task, index, columnId, onOpen }) => {
  const ref = useRef(null);
  const { moveTaskLocal, persistTaskMove } = useBoard();

  const [{ isDragging }, drag] = useDrag({
    type: DND_ITEM_TYPES.TASK,
    item: () => ({ id: task._id, index, columnId, originalColumnId: columnId, originalIndex: index }),
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
    end: (item, monitor) => {
      if (!monitor.didDrop()) return;
      // Persist final position once the drag operation completes.
      persistTaskMove(item.id, item.originalColumnId, item.columnId, item.index);
    },
  });

  const [, drop] = useDrop({
    accept: DND_ITEM_TYPES.TASK,
    hover: (draggedItem, monitor) => {
      if (!ref.current) return;
      const dragIndex = draggedItem.index;
      const hoverIndex = index;
      const dragColumnId = draggedItem.columnId;

      if (dragColumnId === columnId && dragIndex === hoverIndex) return;

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      // Only swap once the pointer has crossed the midpoint of the target
      // card, to avoid rapid flicker between adjacent items.
      if (dragColumnId === columnId) {
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;
      }

      moveTaskLocal(draggedItem.id, dragColumnId, columnId, hoverIndex);
      draggedItem.index = hoverIndex;
      draggedItem.columnId = columnId;
    },
  });

  drag(drop(ref));

  const priorityMeta = PRIORITY_META[task.priority] || PRIORITY_META.medium;
  const dueDateStatus = getDueDateStatus(task.dueDate);

  return (
    <div
      ref={ref}
      onClick={() => onOpen(task)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onOpen(task)}
      className={`index-card cursor-pointer p-3 ${isDragging ? 'opacity-40' : 'opacity-100'} ${
        task.isCompleted ? 'opacity-70' : ''
      }`}
    >
      {task.labels?.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {task.labels.map((label, i) => (
            <span
              key={i}
              className="h-1.5 w-7 rounded-full"
              style={{ backgroundColor: label.color }}
              title={label.name}
            />
          ))}
        </div>
      )}

      <p className={`text-sm font-medium leading-snug text-ink-800 ${task.isCompleted ? 'line-through text-ink-300' : ''}`}>
        {task.title}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <span className={`badge ${priorityMeta.bg} ${priorityMeta.color}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${priorityMeta.dot}`} />
          {priorityMeta.label}
        </span>

        {task.dueDate && (
          <span className={`badge ${DUE_DATE_STYLES[dueDateStatus]}`}>
            {formatDate(task.dueDate, 'MMM d')}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-ink-300">
          {task.description && <AlignLeft size={13} />}
          {task.comments?.length > 0 && (
            <span className="flex items-center gap-0.5 text-xs">
              <MessageSquare size={13} /> {task.comments.length}
            </span>
          )}
          {task.attachments?.length > 0 && (
            <span className="flex items-center gap-0.5 text-xs">
              <Paperclip size={13} /> {task.attachments.length}
            </span>
          )}
        </div>

        {task.assignedTo?.length > 0 && (
          <div className="flex -space-x-1.5">
            {task.assignedTo.slice(0, 3).map((assignee) => (
              <Avatar key={assignee._id} user={assignee} size="xs" ring />
            ))}
            {task.assignedTo.length > 3 && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink-100 text-[10px] font-medium text-ink-500 ring-2 ring-paper-50">
                +{task.assignedTo.length - 3}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;
