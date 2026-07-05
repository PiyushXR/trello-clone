import Drawer from '../ui/Drawer';
import TaskDetailPanel from './TaskDetailPanel';
import { useBoard } from '../../context/BoardContext';

/**
 * Slide-over presentation of a task's details, opened from a TaskCard
 * on the board. Delegates all editing logic to TaskDetailPanel and
 * syncs changes back into the shared BoardContext state.
 */
const TaskModal = ({ task, isOpen, onClose }) => {
  const { updateTaskInState, deleteTask } = useBoard();

  if (!task) return null;

  const handleUpdated = (updatedTask) => {
    updateTaskInState(updatedTask);
  };

  const handleDeleted = (taskId, columnId) => {
    deleteTask(taskId, columnId);
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={<span className="font-display text-sm font-semibold text-ink-400">Task details</span>}
      width="max-w-xl"
    >
      <TaskDetailPanel task={task} onUpdated={handleUpdated} onDeleted={handleDeleted} />
    </Drawer>
  );
};

export default TaskModal;
