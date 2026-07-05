import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { AlignLeft, Calendar, CheckCircle2, Circle, MessageSquare, Tag, Trash2, Users } from 'lucide-react';
import { taskApi } from '../../api/task.api';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/helpers';
import PrioritySelect from './PrioritySelect';
import AssigneePicker from './AssigneePicker';
import LabelPicker from './LabelPicker';
import CommentSection from './CommentSection';
import ActivityTimeline from './ActivityTimeline';
import ConfirmDialog from '../ui/ConfirmDialog';

const TABS = {
  COMMENTS: 'comments',
  ACTIVITY: 'activity',
};

/**
 * Renders the full editable task experience: title, description,
 * priority, due date, labels, assignees, comments, and activity log.
 * Used both inside the board's slide-over Drawer (TaskModal) and the
 * standalone /tasks/:id page (TaskDetails), so all editing logic lives
 * here exactly once.
 */
const TaskDetailPanel = ({ task, onUpdated, onDeleted, showDeleteAction = true }) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState(TABS.COMMENTS);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSavingField, setIsSavingField] = useState(null);

  const { register, control, watch, setValue, reset } = useForm({
    defaultValues: {
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    },
  });

  useEffect(() => {
    reset({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task._id]);

  const persistField = async (fieldName, value) => {
    setIsSavingField(fieldName);
    try {
      const { data } = await taskApi.update(task._id, { [fieldName]: value });
      onUpdated(data.data.task);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSavingField(null);
    }
  };

  const handleTitleBlur = () => {
    const value = watch('title').trim();
    if (value && value !== task.title) persistField('title', value);
    else setValue('title', task.title);
  };

  const handleDescriptionBlur = () => {
    const value = watch('description');
    if (value !== task.description) persistField('description', value);
  };

  const handlePriorityChange = (priority) => {
    setValue('priority', priority);
    persistField('priority', priority);
  };

  const handleDueDateChange = (e) => {
    const value = e.target.value;
    setValue('dueDate', value);
    persistField('dueDate', value ? new Date(value).toISOString() : null);
  };

  const handleToggleComplete = () => {
    persistField('isCompleted', !task.isCompleted);
  };

  const handleAssigneesChange = (assignees) => {
    persistField('assignedTo', assignees.map((a) => a._id));
  };

  const handleLabelsChange = (labels) => {
    persistField('labels', labels);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await taskApi.remove(task._id);
      toast.success('Task deleted');
      onDeleted(task._id, task.columnId);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setIsDeleting(false);
    }
  };

  const handleCommentAdded = (comment) => {
    onUpdated({ ...task, comments: [...(task.comments || []), comment] });
  };

  const handleCommentDeleted = (commentId) => {
    onUpdated({ ...task, comments: (task.comments || []).filter((c) => c._id !== commentId) });
  };

  return (
    <div className="flex flex-col gap-6 px-5 py-5">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleToggleComplete}
          className="mt-1 shrink-0 text-ink-300 hover:text-sage-500"
          aria-label={task.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
        >
          {task.isCompleted ? (
            <CheckCircle2 size={22} className="text-sage-500" />
          ) : (
            <Circle size={22} />
          )}
        </button>
        <textarea
          rows={1}
          className={`w-full resize-none border-none bg-transparent font-display text-xl font-semibold text-ink-800 outline-none focus:ring-0 ${
            task.isCompleted ? 'line-through text-ink-300' : ''
          }`}
          {...register('title')}
          onBlur={handleTitleBlur}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), e.target.blur())}
        />
        {showDeleteAction && (
          <button
            type="button"
            onClick={() => setIsDeleteOpen(true)}
            className="btn-icon shrink-0 text-ink-300 hover:bg-coral-50 hover:text-coral-500"
            aria-label="Delete task"
          >
            <Trash2 size={17} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="input-label flex items-center gap-1.5">
            <Tag size={12} /> Priority
          </label>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => (
              <PrioritySelect value={field.value} onChange={handlePriorityChange} />
            )}
          />
        </div>

        <div>
          <label className="input-label flex items-center gap-1.5" htmlFor="task-due-date">
            <Calendar size={12} /> Due date
          </label>
          <input
            id="task-due-date"
            type="date"
            className="input-field"
            {...register('dueDate')}
            onChange={handleDueDateChange}
          />
        </div>
      </div>

      <div>
        <label className="input-label flex items-center gap-1.5">
          <Tag size={12} /> Labels
        </label>
        <LabelPicker labels={task.labels || []} onChange={handleLabelsChange} />
      </div>

      <div>
        <label className="input-label flex items-center gap-1.5">
          <Users size={12} /> Assignees
        </label>
        <AssigneePicker assignees={task.assignedTo || []} onChange={handleAssigneesChange} />
      </div>

      <div>
        <label className="input-label flex items-center gap-1.5" htmlFor="task-description">
          <AlignLeft size={12} /> Description
        </label>
        <textarea
          id="task-description"
          rows={4}
          placeholder="Add a more detailed description…"
          className="input-field resize-none"
          {...register('description')}
          onBlur={handleDescriptionBlur}
        />
        {isSavingField === 'description' && <p className="mt-1 text-xs text-ink-300">Saving…</p>}
      </div>

      <div>
        <div className="flex gap-1 border-b border-paper-200">
          <button
            type="button"
            onClick={() => setActiveTab(TABS.COMMENTS)}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === TABS.COMMENTS
                ? 'border-amber-400 text-ink-800'
                : 'border-transparent text-ink-300 hover:text-ink-500'
            }`}
          >
            <MessageSquare size={14} /> Comments ({task.comments?.length || 0})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab(TABS.ACTIVITY)}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              activeTab === TABS.ACTIVITY
                ? 'border-amber-400 text-ink-800'
                : 'border-transparent text-ink-300 hover:text-ink-500'
            }`}
          >
            Activity
          </button>
        </div>

        <div className="pt-4">
          {activeTab === TABS.COMMENTS ? (
            <CommentSection
              taskId={task._id}
              comments={task.comments || []}
              onCommentAdded={handleCommentAdded}
              onCommentDeleted={handleCommentDeleted}
            />
          ) : (
            <ActivityTimeline activity={task.activity || []} />
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete this task?"
        message="This action cannot be undone."
        confirmLabel="Delete task"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default TaskDetailPanel;
