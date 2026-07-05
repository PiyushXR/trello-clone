import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import Modal from '../ui/Modal';
import FormField from '../ui/FormField';
import PrioritySelect from './PrioritySelect';
import AssigneePicker from './AssigneePicker';
import { useBoard } from '../../context/BoardContext';
import { useToast } from '../../context/ToastContext';
import { TASK_PRIORITY } from '../../utils/constants';

const CreateTaskModal = ({ isOpen, onClose, columnId }) => {
  const { createTask } = useBoard();
  const { toast } = useToast();
  const [assignees, setAssignees] = useState([]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { title: '', dueDate: '', priority: TASK_PRIORITY.MEDIUM },
  });

  const handleClose = () => {
    reset();
    setAssignees([]);
    onClose();
  };

  const onSubmit = async (formValues) => {
    const task = await createTask(columnId, {
      title: formValues.title,
      priority: formValues.priority,
      dueDate: formValues.dueDate ? new Date(formValues.dueDate).toISOString() : undefined,
      assignedTo: assignees.map((a) => a._id),
    });
    if (task) {
      toast.success('Task created');
      handleClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add task" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Title" htmlFor="task-title" error={errors.title?.message} required>
          <input
            id="task-title"
            autoFocus
            type="text"
            placeholder="What needs to be done?"
            className="input-field"
            {...register('title', {
              required: 'Task title is required',
              maxLength: { value: 200, message: 'Must be under 200 characters' },
            })}
          />
        </FormField>

        <div>
          <span className="input-label">Priority</span>
          <Controller
            control={control}
            name="priority"
            render={({ field }) => <PrioritySelect value={field.value} onChange={field.onChange} />}
          />
        </div>

        <FormField label="Due date (optional)" htmlFor="task-due-date">
          <input id="task-due-date" type="date" className="input-field" {...register('dueDate')} />
        </FormField>

        <div>
          <span className="input-label">Assign to (optional)</span>
          <AssigneePicker assignees={assignees} onChange={setAssignees} />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={handleClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-accent">
            {isSubmitting ? 'Creating…' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateTaskModal;
