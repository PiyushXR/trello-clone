import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Settings, Trash2, UserPlus, X } from 'lucide-react';
import { workspaceApi } from '../api/workspace.api';
import { boardApi } from '../api/board.api';
import { useAuth } from '../context/AuthContext';
import { useWorkspaces } from '../context/WorkspaceContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/helpers';
import { WORKSPACE_ROLES } from '../utils/constants';
import BoardCard from '../components/board/BoardCard';
import CreateBoardModal from '../components/board/CreateBoardModal';
import Avatar from '../components/ui/Avatar';
import Modal from '../components/ui/Modal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import { FullPageSpinner } from '../components/ui/Spinner';
import UserSearchInput from '../components/search/UserSearchInput';

const Workspace = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { removeWorkspace } = useWorkspaces();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [workspace, setWorkspace] = useState(null);
  const [boards, setBoards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateBoardOpen, setIsCreateBoardOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [workspaceRes, boardsRes] = await Promise.all([
        workspaceApi.getById(id),
        boardApi.getByWorkspace(id),
      ]);
      setWorkspace(workspaceRes.data.data.workspace);
      setBoards(boardsRes.data.data.boards);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isOwner = workspace?.owner === user?._id || workspace?.owner?._id === user?._id;
  const currentMember = workspace?.members?.find(
    (m) => (m.user?._id || m.user) === user?._id
  );
  const canManage = isOwner || currentMember?.role === WORKSPACE_ROLES.ADMIN;

  const handleAddMember = async (selectedUser) => {
    try {
      const { data } = await workspaceApi.addMember(id, { email: selectedUser.email });
      setWorkspace(data.data.workspace);
      toast.success(`${selectedUser.name} added to workspace`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleRemoveMember = async (memberId) => {
    try {
      const { data } = await workspaceApi.removeMember(id, memberId);
      setWorkspace(data.data.workspace);
      toast.success('Member removed');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteWorkspace = async () => {
    setIsDeleting(true);
    try {
      await removeWorkspace(id);
      toast.success('Workspace deleted');
      navigate('/dashboard');
    } catch (error) {
      toast.error(getErrorMessage(error));
      setIsDeleting(false);
    }
  };

  if (isLoading) return <FullPageSpinner label="Loading workspace…" />;
  if (!workspace) return null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-800">{workspace.title}</h1>
          {workspace.description && (
            <p className="mt-1 max-w-xl text-sm text-ink-400">{workspace.description}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMembersOpen(true)}
            className="btn-secondary"
          >
            <UserPlus size={15} /> Members
          </button>
          {isOwner && (
            <button
              type="button"
              onClick={() => setIsDeleteOpen(true)}
              className="btn-icon text-coral-400 hover:bg-coral-50 hover:text-coral-500"
              aria-label="Delete workspace"
            >
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-ink-700">Boards</h2>
        <button type="button" onClick={() => setIsCreateBoardOpen(true)} className="btn-accent">
          <Plus size={16} /> New board
        </button>
      </div>

      <div className="mt-4">
        {boards.length === 0 ? (
          <EmptyState
            icon={Settings}
            title="No boards yet"
            description="Create a board to start organizing tasks into columns."
            action={
              <button type="button" onClick={() => setIsCreateBoardOpen(true)} className="btn-accent">
                <Plus size={16} /> Create board
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {boards.map((board) => (
              <BoardCard key={board._id} board={board} />
            ))}
          </div>
        )}
      </div>

      <CreateBoardModal
        isOpen={isCreateBoardOpen}
        onClose={() => setIsCreateBoardOpen(false)}
        workspaceId={id}
        onCreated={(board) => setBoards((prev) => [board, ...prev])}
      />

      <Modal
        isOpen={isMembersOpen}
        onClose={() => setIsMembersOpen(false)}
        title="Workspace members"
        size="md"
      >
        <div className="flex flex-col gap-4">
          {canManage && (
            <UserSearchInput
              onSelect={handleAddMember}
              placeholder="Invite by email…"
              excludeIds={[
                workspace.owner?._id || workspace.owner,
                ...(workspace.members?.map((m) => m.user?._id || m.user) || []),
              ]}
            />
          )}

          <ul className="flex flex-col divide-y divide-paper-200">
            <li className="flex items-center justify-between py-2.5">
              <div className="flex items-center gap-2.5">
                <Avatar user={typeof workspace.owner === 'object' ? workspace.owner : user} size="sm" />
                <div>
                  <p className="text-sm font-medium text-ink-700">
                    {typeof workspace.owner === 'object' ? workspace.owner.name : user?.name}
                  </p>
                  <p className="text-xs text-ink-300">Owner</p>
                </div>
              </div>
            </li>
            {workspace.members
              ?.filter((m) => (m.user?._id || m.user) !== (workspace.owner?._id || workspace.owner))
              .map((member) => (
                <li key={member.user?._id || member.user} className="flex items-center justify-between py-2.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar user={member.user} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-ink-700">{member.user?.name}</p>
                      <p className="text-xs capitalize text-ink-300">{member.role}</p>
                    </div>
                  </div>
                  {canManage && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member.user?._id || member.user)}
                      className="text-ink-300 hover:text-coral-500"
                      aria-label={`Remove ${member.user?.name}`}
                    >
                      <X size={16} />
                    </button>
                  )}
                </li>
              ))}
          </ul>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteWorkspace}
        title="Delete this workspace?"
        message="This permanently deletes all boards, columns, and tasks inside it. This cannot be undone."
        confirmLabel="Delete workspace"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default Workspace;
