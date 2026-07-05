import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import Modal from '../ui/Modal';
import FormField from '../ui/FormField';
import { boardApi } from '../../api/board.api';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../utils/helpers';

const BACKGROUND_OPTIONS = [
  '#252c56',
  '#e8a33d',
  '#e85d5d',
  '#568c47',
  '#4f9fd6',
  '#8b6fd6',
  '#b3711a',
  '#161a2e',
];

const CreateBoardModal = ({ isOpen, onClose, workspaceId, onCreated }) => {
  const { toast } = useToast();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { title: '', background: BACKGROUND_OPTIONS[0] } });

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (formValues) => {
    try {
      const { data } = await boardApi.create({ ...formValues, workspaceId });
      toast.success('Board created successfully');
      handleClose();
      onCreated?.(data.data.board);
      navigate(`/boards/${data.data.board._id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Create board" size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FormField label="Board title" htmlFor="board-title" error={errors.title?.message} required>
          <input
            id="board-title"
            type="text"
            placeholder="e.g. Q3 Product Roadmap"
            className="input-field"
            {...register('title', {
              required: 'Board title is required',
              minLength: { value: 1, message: 'Title is required' },
              maxLength: { value: 100, message: 'Must be under 100 characters' },
            })}
          />
        </FormField>

        <div>
          <span className="input-label">Background</span>
          <Controller
            control={control}
            name="background"
            render={({ field }) => (
              <div className="flex flex-wrap gap-2">
                {BACKGROUND_OPTIONS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => field.onChange(color)}
                    className={`h-9 w-9 rounded-lg transition-all ${
                      field.value === color
                        ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-paper-50'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Select background color ${color}`}
                  />
                ))}
              </div>
            )}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={handleClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="btn-accent">
            {isSubmitting ? 'Creating…' : 'Create board'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateBoardModal;
