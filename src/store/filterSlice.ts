import type { StateCreator } from 'zustand';
import type { TaskFilters, TaskStatus, TaskPriority } from '../types';

export interface FilterSlice {
  filters: TaskFilters;
  setSearchFilter: (search: string) => void;
  setStatusFilter: (status: TaskStatus | 'all') => void;
  setPriorityFilter: (priority: TaskPriority | 'all') => void;
  clearFilters: () => void;
}

const initialFilters: TaskFilters = {
  search: '',
  status: 'all',
  priority: 'all',
};

export const createFilterSlice: StateCreator<FilterSlice> = (set) => ({
  filters: initialFilters,

  setSearchFilter: (search) =>
    set((state) => ({ filters: { ...state.filters, search } })),

  setStatusFilter: (status) =>
    set((state) => ({ filters: { ...state.filters, status } })),

  setPriorityFilter: (priority) =>
    set((state) => ({ filters: { ...state.filters, priority } })),

  clearFilters: () => set({ filters: initialFilters }),
});
