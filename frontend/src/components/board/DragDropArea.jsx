import { useState } from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Plus } from 'lucide-react';
import { useBoard } from '../../context/BoardContext';
import Column from './Column';
import TaskModal from '../task/TaskModal';

/**
 * Hosts the react-dnd context and lays out all columns horizontally
 * with native scroll. Also owns which task's detail Drawer is open,
 * since that state is shared across every column's cards.
 */
const DragDropArea = () => {
  const { columns } = useBoard();
  const [activeTask, setActiveTask] = useState(null);
  const [isAddingColumn, setIsAddingColumn] = useState(false);
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const { createColumn } = useBoard();

  const handleOpenTask = (task) => setActiveTask(task);
  const handleCloseTask = () => setActiveTask(null);

  const handleCreateColumn = async () => {
    const trimmed = newColumnTitle.trim();
    if (!trimmed) {
      setIsAddingColumn(false);
      return;
    }
    await createColumn(trimmed);
    setNewColumnTitle('');
    setIsAddingColumn(false);
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex h-full gap-3 overflow-x-auto px-4 pb-4 md:px-8">
        {columns.map((column) => (
          <Column key={column._id} column={column} onOpenTask={handleOpenTask} />
        ))}

        <div className="w-72 shrink-0">
          {isAddingColumn ? (
            <div className="rounded-xl bg-paper-200/70 p-2">
              <input
                autoFocus
                type="text"
                value={newColumnTitle}
                onChange={(e) => setNewColumnTitle(e.target.value)}
                onBlur={handleCreateColumn}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.target.blur();
                  if (e.key === 'Escape') {
                    setNewColumnTitle('');
                    setIsAddingColumn(false);
                  }
                }}
                placeholder="Column title…"
                className="w-full rounded-md border border-amber-400 bg-paper-50 px-2.5 py-2 text-sm font-medium text-ink-800 outline-none"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddingColumn(true)}
              className="flex w-full items-center gap-1.5 rounded-xl bg-paper-200/50 px-3 py-2.5 text-sm font-medium text-ink-400 hover:bg-paper-200 hover:text-ink-600"
            >
              <Plus size={16} /> Add column
            </button>
          )}
        </div>
      </div>

      <TaskModal task={activeTask} isOpen={Boolean(activeTask)} onClose={handleCloseTask} />
    </DndProvider>
  );
};

export default DragDropArea;
