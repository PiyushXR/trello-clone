import { useRef, useState } from 'react';
import { useDrop } from 'react-dnd';
import { MoreHorizontal, Plus, Trash2 } from 'lucide-react';
import { DND_ITEM_TYPES } from '../../utils/constants';
import { useBoard } from '../../context/BoardContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import TaskCard from '../task/TaskCard';
import ConfirmDialog from '../ui/ConfirmDialog';
import CreateTaskModal from '../task/CreateTaskModal';

const Column = ({ column, onOpenTask }) => {
  const { moveTaskLocal, persistTaskMove, updateColumnTitle, deleteColumn } = useBoard();
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const menuRef = useRef(null);

  useClickOutside(menuRef, () => setIsMenuOpen(false), isMenuOpen);

  // Drop target for the column body itself — handles dropping onto
  // empty space below the last card (append to end of column).
  const [{ isOver }, drop] = useDrop({
    accept: DND_ITEM_TYPES.TASK,
    drop: (draggedItem) => {
      persistTaskMove(draggedItem.id, draggedItem.originalColumnId, draggedItem.columnId, draggedItem.index);
    },
    hover: (draggedItem, monitor) => {
      if (!monitor.isOver({ shallow: true })) return;
      if (column.tasks.length > 0) return; // TaskCard handles hover when cards exist
      if (draggedItem.columnId === column._id) return;
      moveTaskLocal(draggedItem.id, draggedItem.columnId, column._id, 0);
      draggedItem.columnId = column._id;
      draggedItem.index = 0;
    },
    collect: (monitor) => ({ isOver: monitor.isOver({ shallow: true }) }),
  });

  const handleTitleSave = () => {
    setIsEditingTitle(false);
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== column.title) {
      updateColumnTitle(column._id, trimmed);
    } else {
      setTitleDraft(column.title);
    }
  };

  const handleDelete = () => {
    deleteColumn(column._id);
    setIsDeleteOpen(false);
  };

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-paper-200/70 max-h-full">
      <div className="flex items-center justify-between gap-2 px-3 pt-3 pb-2">
        {isEditingTitle ? (
          <input
            autoFocus
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.target.blur();
              if (e.key === 'Escape') {
                setTitleDraft(column.title);
                setIsEditingTitle(false);
              }
            }}
            className="w-full rounded-md border border-amber-400 bg-paper-50 px-2 py-1 text-sm font-semibold text-ink-800 outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setIsEditingTitle(true)}
            className="min-w-0 flex-1 truncate rounded-md px-1.5 py-1 text-left text-sm font-semibold text-ink-700 hover:bg-paper-100"
          >
            {column.title}
            <span className="ml-1.5 text-xs font-normal text-ink-300">{column.tasks.length}</span>
          </button>
        )}

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            className="btn-icon h-7 w-7 shrink-0"
            aria-label="Column options"
          >
            <MoreHorizontal size={16} />
          </button>
          {isMenuOpen && (
            <div className="absolute right-0 z-30 mt-1 w-40 rounded-lg border border-paper-300 bg-paper-50 py-1 shadow-pop animate-scale-in origin-top-right">
              <button
                type="button"
                onClick={() => {
                  setIsMenuOpen(false);
                  setIsDeleteOpen(true);
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-coral-500 hover:bg-coral-50"
              >
                <Trash2 size={14} /> Delete column
              </button>
            </div>
          )}
        </div>
      </div>

      <div
        ref={drop}
        className={`flex-1 overflow-y-auto px-2 pb-2 flex flex-col gap-2 min-h-[60px] rounded-md transition-colors ${
          isOver && column.tasks.length === 0 ? 'bg-amber-100/60' : ''
        }`}
      >
        {column.tasks.map((task, index) => (
          <TaskCard key={task._id} task={task} index={index} columnId={column._id} onOpen={onOpenTask} />
        ))}
      </div>

      <div className="px-2 pb-3 pt-1">
        <button
          type="button"
          onClick={() => setIsAddTaskOpen(true)}
          className="flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-ink-400 hover:bg-paper-100 hover:text-ink-600"
        >
          <Plus size={15} /> Add task
        </button>
      </div>

      <CreateTaskModal
        isOpen={isAddTaskOpen}
        onClose={() => setIsAddTaskOpen(false)}
        columnId={column._id}
      />

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete this column?"
        message={`"${column.title}" and all ${column.tasks.length} task(s) inside it will be deleted permanently.`}
        confirmLabel="Delete column"
      />
    </div>
  );
};

export default Column;
