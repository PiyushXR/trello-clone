import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { workspaceApi } from '../api/workspace.api';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import { getErrorMessage } from '../utils/helpers';

const WorkspaceContext = createContext(null);

export const WorkspaceProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWorkspaces = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await workspaceApi.getAll();
      setWorkspaces(data.data.workspaces);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces();
    } else {
      setWorkspaces([]);
      setIsLoading(false);
    }
  }, [isAuthenticated, fetchWorkspaces]);

  const createWorkspace = useCallback(
    async (payload) => {
      const { data } = await workspaceApi.create(payload);
      setWorkspaces((prev) => [data.data.workspace, ...prev]);
      return data.data.workspace;
    },
    []
  );

  const updateWorkspace = useCallback(async (id, payload) => {
    const { data } = await workspaceApi.update(id, payload);
    setWorkspaces((prev) => prev.map((w) => (w._id === id ? data.data.workspace : w)));
    return data.data.workspace;
  }, []);

  const removeWorkspace = useCallback(async (id) => {
    await workspaceApi.remove(id);
    setWorkspaces((prev) => prev.filter((w) => w._id !== id));
  }, []);

  const value = {
    workspaces,
    isLoading,
    fetchWorkspaces,
    createWorkspace,
    updateWorkspace,
    removeWorkspace,
  };

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
};

export const useWorkspaces = () => {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspaces must be used within a WorkspaceProvider');
  return context;
};
