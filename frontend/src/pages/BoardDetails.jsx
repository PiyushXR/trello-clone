import { useParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';
import { BoardProvider, useBoard } from '../context/BoardContext';
import DragDropArea from '../components/board/DragDropArea';
import { FullPageSpinner } from '../components/ui/Spinner';
import Modal from '../components/ui/Modal';
import UserSearchInput from '../components/search/UserSearchInput';
import Avatar from '../components/ui/Avatar';
import { boardApi } from '../api/board.api';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/helpers';

const BoardDetailsContent = () => {
  const { board, columns, isLoading, setBoard } = useBoard();
  const { toast } = useToast();
  const [isMembersOpen, setIsMembersOpen] = useState(false);

  const handleAddMember = async (user) => {
    try {
      const { data } = await boardApi.addMember(board._id, user.email);
      setBoard(data.data.board);
      toast.success(`${user.name} added to board`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (isLoading || !board) return <FullPageSpinner label="Loading board…" />;

  return (
    <div className="flex h-full flex-col">
      <div
        className="flex shrink-0 items-center justify-between px-4 py-4 md:px-8"
        style={{ backgroundColor: `${board.background}14` }}
      >
        <div>
          <h1 className="font-display text-xl font-semibold text-ink-800">{board.title}</h1>
          <p className="text-xs text-ink-400">
            {columns.length} column{columns.length !== 1 ? 's' : ''} ·{' '}
            {columns.reduce((sum, c) => sum + c.tasks.length, 0)} task
            {columns.reduce((sum, c) => sum + c.tasks.length, 0) !== 1 ? 's' : ''}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {board.members?.slice(0, 5).map((member) => (
              <Avatar key={member._id} user={member} size="sm" ring />
            ))}
          </div>
          <button type="button" onClick={() => setIsMembersOpen(true)} className="btn-secondary">
            <UserPlus size={15} /> Invite
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden pt-4">
        <DragDropArea />
      </div>

      <Modal
        isOpen={isMembersOpen}
        onClose={() => setIsMembersOpen(false)}
        title="Invite to board"
        size="md"
      >
        <div className="flex flex-col gap-4">
          <UserSearchInput
            onSelect={handleAddMember}
            placeholder="Invite by email…"
            excludeIds={board.members?.map((m) => m._id) || []}
          />
          <ul className="flex flex-col divide-y divide-paper-200">
            {board.members?.map((member) => (
              <li key={member._id} className="flex items-center gap-2.5 py-2.5">
                <Avatar user={member} size="sm" />
                <div>
                  <p className="text-sm font-medium text-ink-700">{member.name}</p>
                  <p className="text-xs text-ink-300">{member.email}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Modal>
    </div>
  );
};

const BoardDetails = () => {
  const { id } = useParams();

  return (
    <BoardProvider boardId={id} key={id}>
      <BoardDetailsContent />
    </BoardProvider>
  );
};

export default BoardDetails;
