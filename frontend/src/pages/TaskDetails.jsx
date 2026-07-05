import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { taskApi } from '../api/task.api';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/helpers';
import TaskDetailPanel from '../components/task/TaskDetailPanel';
import { FullPageSpinner } from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';

const TaskDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [task, setTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const loadTask = useCallback(async () => {
    setIsLoading(true);
    setNotFound(false);
    try {
      const { data } = await taskApi.getById(id);
      setTask(data.data.task);
    } catch (error) {
      if (error.response?.status === 404) {
        setNotFound(true);
      } else {
        toast.error(getErrorMessage(error));
      }
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  const handleUpdated = (updatedTask) => setTask((prev) => ({ ...prev, ...updatedTask }));

  const handleDeleted = () => {
    toast.success('Task deleted');
    navigate(task?.boardId ? `/boards/${task.boardId}` : '/dashboard');
  };

  if (isLoading) return <FullPageSpinner label="Loading task…" />;

  if (notFound || !task) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          title="Task not found"
          description="This task may have been deleted, or you may not have access to it."
          action={
            <Link to="/dashboard" className="btn-accent">
              Back to dashboard
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-400 hover:text-ink-700"
      >
        <ArrowLeft size={15} /> Back
      </button>

      <div className="index-card">
        <TaskDetailPanel task={task} onUpdated={handleUpdated} onDeleted={handleDeleted} />
      </div>
    </div>
  );
};

export default TaskDetails;
