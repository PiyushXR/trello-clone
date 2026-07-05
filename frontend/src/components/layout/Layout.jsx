import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useWorkspaces } from '../../context/WorkspaceContext';
import CreateWorkspaceModal from '../workspace/CreateWorkspaceModal';

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCreateWorkspaceOpen, setIsCreateWorkspaceOpen] = useState(false);
  const { workspaces } = useWorkspaces();

  return (
    <div className="flex h-screen overflow-hidden bg-paper-100">
      <Sidebar
        workspaces={workspaces}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onCreateWorkspace={() => {
          setIsSidebarOpen(false);
          setIsCreateWorkspaceOpen(true);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)} />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      <CreateWorkspaceModal
        isOpen={isCreateWorkspaceOpen}
        onClose={() => setIsCreateWorkspaceOpen(false)}
      />
    </div>
  );
};

export default Layout;
