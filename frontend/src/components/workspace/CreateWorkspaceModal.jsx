import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Modal from '../ui/Modal';
import FormField from '../ui/FormField';
import { useWorkspaces } from '../../context/WorkspaceContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/helpers';

const CreateWorkspaceModal = ({ isOpen, onClose }) => {
  const { createWorkspace } = useWorkspaces();
  const { toast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { title: '', description: '' } });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (formValues) => {
    try {
      const workspace = await createWorkspace(formValues);
      toast.success('Workspace created successfully');
      handleClose();
      navigate(`/workspaces/${workspace._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create workspace" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Workspace name" htmlFor="ws-title" error={errors.title?.message} required>
          <input
            id="ws-title"
            type="text"
            placeholder="e.g. Marketing Team"
            className="input-field"
            {...register('title', {
              required: 'Workspace name is required',
              minLength: { value: 2, message: 'Must be at least 2 characters' },
              maxLength: { value: 100, message: 'Must be under 100 characters' },
            })}
          />
        </FormField>

        <FormField label="Description (optional)" htmlFor="ws-description">
          <textarea
            id="ws-description"
            rows={3}
            placeholder="What's this workspace for?"
            className="input-field resize-none"
            {...register('description', {
              maxLength: { value: 500, message: 'Must be under 500 characters' },
            })}
          />
        </FormField>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={handleClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-accent">
            {isSubmitting ? 'Creating…' : 'Create workspace'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateWorkspaceModal;
