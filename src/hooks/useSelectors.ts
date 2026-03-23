import { useShallow } from 'zustand/react/shallow';
import { useAppStore, type AppStore } from '../store';
import type { Task, TaskStatus } from '../types';

// Shallow selectors to avoid unnecessary re-renders
export const useTasks = (): Task[] => useAppStore((s) => s.tasks);
export const useIsLoading = (): boolean => useAppStore((s) => s.isLoading);
export const useError = (): string | null => useAppStore((s) => s.error);
export const useFilters = () => useAppStore(useShallow((s) => s.filters));

// Actions (stable references — won't cause re-renders)
export const useTaskActions = () =>
  useAppStore(
    useShallow((s) => ({
      fetchTasks: s.fetchTasks,
      addTask: s.addTask,
      editTask: s.editTask,
      removeTask: s.removeTask,
      moveTask: s.moveTask,
      reorderTask: s.reorderTask,
      bulkMarkDone: s.bulkMarkDone,
    }))
  );

export const useFilterActions = () =>
  useAppStore(
    useShallow((s) => ({
      setSearchFilter: s.setSearchFilter,
      setStatusFilter: s.setStatusFilter,
      setPriorityFilter: s.setPriorityFilter,
      clearFilters: s.clearFilters,
    }))
  );

// Derived selectors — useMemo-style via useShallow for array equality
export const useFilteredTasks = (): Task[] =>
  useAppStore(
    useShallow((s: AppStore) => {
      const { search, status, priority } = s.filters;
      let result = s.tasks;

      if (search) {
        const q = search.toLowerCase();
        result = result.filter((t) => t.title.toLowerCase().includes(q));
      }
      if (status !== 'all') {
        result = result.filter((t) => t.status === status);
      }
      if (priority !== 'all') {
        result = result.filter((t) => t.priority === priority);
      }

      return result;
    })
  );

export const useTasksByStatus = (status: TaskStatus): Task[] =>
  useAppStore(
    useShallow((s: AppStore) => {
      const { search, priority, status: statusFilter } = s.filters;

      // If a status filter is active and doesn't match this column, return empty
      if (statusFilter !== 'all' && statusFilter !== status) {
        return [];
      }

      let result = s.tasks.filter((t) => t.status === status);

      if (search) {
        const q = search.toLowerCase();
        result = result.filter((t) => t.title.toLowerCase().includes(q));
      }
      if (priority !== 'all') {
        result = result.filter((t) => t.priority === priority);
      }

      return result;
    })
  );

export const useTotalCount = (): number => useAppStore((s) => s.tasks.length);
export const useCompletedCount = (): number =>
  useAppStore((s) => s.tasks.filter((t) => t.status === 'done').length);
