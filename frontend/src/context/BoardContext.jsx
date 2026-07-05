import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { boardApi } from '../api/board.api';
import { columnApi } from '../api/column.api';
import { taskApi } from '../api/task.api';
import { useSocket } from './SocketContext';
import { useToast } from './ToastContext';
import { getErrorMessage } from '../utils/helpers';
import { SOCKET_EVENTS } from '../utils/constants';

const BoardContext = createContext(null);

export const BoardProvider = ({ boardId, children }) => {
  const { socket, joinBoard, leaveBoard } = useSocket();
  const { toast } = useToast();

  const [board, setBoard] = useState(null);
  const [columns, setColumns] = useState([]); // each column carries a `tasks` array
  const [isLoading, setIsLoading] = useState(true);

  const loadBoard = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await boardApi.getFullDetails(boardId);
      setBoard(data.data.board);
      setColumns(data.data.columns);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  // Join/leave the board's socket room for realtime updates
  useEffect(() => {
    if (!boardId) return undefined;
    joinBoard(boardId);
    return () => leaveBoard(boardId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId, socket]);

  // ------------------------------------------------------------------
  // Realtime event wiring
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!socket) return undefined;

    const upsertTask = (task) => {
      setColumns((prev) =>
        prev.map((col) => {
          const withoutTask = col.tasks.filter((t) => t._id !== task._id);
          if (col._id === task.columnId) {
            const inserted = [...withoutTask, task].sort((a, b) => a.order - b.order);
            return { ...col, tasks: inserted };
          }
          return { ...col, tasks: withoutTask };
        })
      );
    };

    const removeTask = ({ id, columnId }) => {
      setColumns((prev) =>
        prev.map((col) =>
          col._id === columnId ? { ...col, tasks: col.tasks.filter((t) => t._id !== id) } : col
        )
      );
    };

    const handleTaskMoved = ({ task }) => upsertTask(task);
    const handleColumnCreated = (column) =>
      setColumns((prev) => [...prev, { ...column, tasks: [] }]);
    const handleColumnUpdated = (column) =>
      setColumns((prev) => prev.map((c) => (c._id === column._id ? { ...c, ...column } : c)));
    const handleColumnDeleted = ({ id }) =>
      setColumns((prev) => prev.filter((c) => c._id !== id));
    const handleColumnReordered = (updatedColumns) => {
      setColumns((prev) => {
        const taskMap = new Map(prev.map((c) => [c._id, c.tasks]));
        return updatedColumns.map((c) => ({ ...c, tasks: taskMap.get(c._id) || [] }));
      });
    };

    socket.on(SOCKET_EVENTS.TASK_CREATED, upsertTask);
    socket.on(SOCKET_EVENTS.TASK_UPDATED, upsertTask);
    socket.on(SOCKET_EVENTS.TASK_DELETED, removeTask);
    socket.on(SOCKET_EVENTS.TASK_MOVED, handleTaskMoved);
    socket.on(SOCKET_EVENTS.COLUMN_CREATED, handleColumnCreated);
    socket.on(SOCKET_EVENTS.COLUMN_UPDATED, handleColumnUpdated);
    socket.on(SOCKET_EVENTS.COLUMN_DELETED, handleColumnDeleted);
    socket.on(SOCKET_EVENTS.COLUMN_REORDERED, handleColumnReordered);

    return () => {
      socket.off(SOCKET_EVENTS.TASK_CREATED, upsertTask);
      socket.off(SOCKET_EVENTS.TASK_UPDATED, upsertTask);
      socket.off(SOCKET_EVENTS.TASK_DELETED, removeTask);
      socket.off(SOCKET_EVENTS.TASK_MOVED, handleTaskMoved);
      socket.off(SOCKET_EVENTS.COLUMN_CREATED, handleColumnCreated);
      socket.off(SOCKET_EVENTS.COLUMN_UPDATED, handleColumnUpdated);
      socket.off(SOCKET_EVENTS.COLUMN_DELETED, handleColumnDeleted);
      socket.off(SOCKET_EVENTS.COLUMN_REORDERED, handleColumnReordered);
    };
  }, [socket]);

  // ------------------------------------------------------------------
  // Column actions
  // ------------------------------------------------------------------
  const createColumn = useCallback(
    async (title) => {
      try {
        const { data } = await columnApi.create({ title, boardId });
        setColumns((prev) => [...prev, { ...data.data.column, tasks: [] }]);
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
    [boardId, toast]
  );

  const updateColumnTitle = useCallback(
    async (columnId, title) => {
      const previous = columns;
      setColumns((prev) => prev.map((c) => (c._id === columnId ? { ...c, title } : c)));
      try {
        await columnApi.update(columnId, { title });
      } catch (error) {
        setColumns(previous);
        toast.error(getErrorMessage(error));
      }
    },
    [columns, toast]
  );

  const deleteColumn = useCallback(
    async (columnId) => {
      const previous = columns;
      setColumns((prev) => prev.filter((c) => c._id !== columnId));
      try {
        await columnApi.remove(columnId);
      } catch (error) {
        setColumns(previous);
        toast.error(getErrorMessage(error));
      }
    },
    [columns, toast]
  );

  // ------------------------------------------------------------------
  // Task actions
  // ------------------------------------------------------------------
  const createTask = useCallback(
    async (columnId, payload) => {
      try {
        const { data } = await taskApi.create({ ...payload, columnId, boardId });
        setColumns((prev) =>
          prev.map((c) => (c._id === columnId ? { ...c, tasks: [...c.tasks, data.data.task] } : c))
        );
        return data.data.task;
      } catch (error) {
        toast.error(getErrorMessage(error));
        return null;
      }
    },
    [boardId, toast]
  );

  const updateTaskInState = useCallback((updatedTask) => {
    setColumns((prev) =>
      prev.map((c) => ({
        ...c,
        tasks: c.tasks.map((t) => (t._id === updatedTask._id ? { ...t, ...updatedTask } : t)),
      }))
    );
  }, []);

  const deleteTask = useCallback(
    async (taskId, columnId) => {
      const previous = columns;
      setColumns((prev) =>
        prev.map((c) => (c._id === columnId ? { ...c, tasks: c.tasks.filter((t) => t._id !== taskId) } : c))
      );
      try {
        await taskApi.remove(taskId);
      } catch (error) {
        setColumns(previous);
        toast.error(getErrorMessage(error));
      }
    },
    [columns, toast]
  );

  /**
   * Reorders tasks in local state ONLY (no API call) — used on every
   * `hover` event while dragging so the UI feels instant. The actual
   * persistence happens once via `persistTaskMove` when the drag ends.
   */
  const moveTaskLocal = useCallback((taskId, sourceColumnId, destinationColumnId, destinationIndex) => {
    setColumns((prev) => {
      const next = prev.map((c) => ({ ...c, tasks: [...c.tasks] }));
      const sourceCol = next.find((c) => c._id === sourceColumnId);
      const destCol = next.find((c) => c._id === destinationColumnId);
      if (!sourceCol || !destCol) return prev;

      const taskIndex = sourceCol.tasks.findIndex((t) => t._id === taskId);
      if (taskIndex === -1) return prev;

      const [movedTask] = sourceCol.tasks.splice(taskIndex, 1);
      movedTask.columnId = destinationColumnId;
      destCol.tasks.splice(destinationIndex, 0, movedTask);

      return next;
    });
  }, []);

  /** Persists a task's final position after a drag operation completes. */
  const persistTaskMove = useCallback(
    async (taskId, sourceColumnId, destinationColumnId, destinationIndex) => {
      try {
        await taskApi.move(taskId, { sourceColumnId, destinationColumnId, destinationIndex });
      } catch (error) {
        toast.error(getErrorMessage(error));
        // Resync with server truth since local optimistic state may have drifted
        loadBoard();
      }
    },
    [toast, loadBoard]
  );

  /**
   * Optimistically moves a task between columns/positions in local
   * state, then persists the move to the backend. Rolls back on failure.
   * Used for non-drag task moves (e.g. a "move to column" control).
   */
  const moveTask = useCallback(
    async (taskId, sourceColumnId, destinationColumnId, destinationIndex) => {
      const previous = columns;

      setColumns((prev) => {
        const next = prev.map((c) => ({ ...c, tasks: [...c.tasks] }));
        const sourceCol = next.find((c) => c._id === sourceColumnId);
        const destCol = next.find((c) => c._id === destinationColumnId);
        if (!sourceCol || !destCol) return prev;

        const taskIndex = sourceCol.tasks.findIndex((t) => t._id === taskId);
        if (taskIndex === -1) return prev;

        const [movedTask] = sourceCol.tasks.splice(taskIndex, 1);
        movedTask.columnId = destinationColumnId;
        destCol.tasks.splice(destinationIndex, 0, movedTask);

        return next;
      });

      try {
        await taskApi.move(taskId, {
          sourceColumnId,
          destinationColumnId,
          destinationIndex,
        });
      } catch (error) {
        setColumns(previous);
        toast.error(getErrorMessage(error));
      }
    },
    [columns, toast]
  );

  const reorderColumns = useCallback(
    async (orderedColumnIds) => {
      const previous = columns;
      setColumns((prev) =>
        orderedColumnIds.map((id) => prev.find((c) => c._id === id)).filter(Boolean)
      );
      try {
        await columnApi.reorder({ boardId, orderedColumnIds });
      } catch (error) {
        setColumns(previous);
        toast.error(getErrorMessage(error));
      }
    },
    [boardId, columns, toast]
  );

  const value = {
    board,
    setBoard,
    columns,
    isLoading,
    refetch: loadBoard,
    createColumn,
    updateColumnTitle,
    deleteColumn,
    createTask,
    updateTaskInState,
    deleteTask,
    moveTask,
    moveTaskLocal,
    persistTaskMove,
    reorderColumns,
  };

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) throw new Error('useBoard must be used within a BoardProvider');
  return context;
};
