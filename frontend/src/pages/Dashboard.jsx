import { useMemo, useState } from 'react';
import { Plus, LayoutGrid } from 'lucide-react';
import { useWorkspaces } from '../context/WorkspaceContext';
import { useAuth } from '../context/AuthContext';
import WorkspaceCard from '../components/workspace/WorkspaceCard';
import CreateWorkspaceModal from '../components/workspace/CreateWorkspaceModal';
import SearchBar from '../components/search/SearchBar';
import EmptyState from '../components/ui/EmptyState';
import { FullPageSpinner } from '../components/ui/Spinner';

const Dashboard = () => {
  const { user } = useAuth();
  const { workspaces, isLoading } = useWorkspaces();
  const [query, setQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const filteredWorkspaces = useMemo(() => {
    if (!query.trim()) return workspaces;
    const lower = query.trim().toLowerCase();
    return workspaces.filter((w) => w.title.toLowerCase().includes(lower));
  }, [workspaces, query]);

  const firstName = user?.name?.split(' ')[0];

  if (isLoading) return <FullPageSpinner label="Loading your workspaces…" />;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink-800">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-ink-400">Here's every workspace you're a part of.</p>
        </div>
        <button type="button" onClick={() => setIsCreateOpen(true)} className="btn-accent shrink-0">
          <Plus size={16} /> New workspace
        </button>
      </div>

      {workspaces.length > 0 && (
        <div className="mt-6 max-w-xs">
          <SearchBar value={query} onChange={setQuery} placeholder="Search workspaces…" />
        </div>
      )}

      <div className="mt-6">
        {workspaces.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="No workspaces yet"
            description="Create your first workspace to start organizing boards and tasks with your team."
            action={
              <button type="button" onClick={() => setIsCreateOpen(true)} className="btn-accent">
                <Plus size={16} /> Create workspace
              </button>
            }
          />
        ) : filteredWorkspaces.length === 0 ? (
          <EmptyState title="No matches" description={`No workspaces match "${query}"`} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredWorkspaces.map((workspace) => (
              <WorkspaceCard key={workspace._id} workspace={workspace} />
            ))}
          </div>
        )}
      </div>

      <CreateWorkspaceModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
};

export default Dashboard;
