import type { StateCreator } from 'zustand';
import type { Task, CreateTaskInput, UpdateTaskInput, TaskStatus } from '../types';
import * as taskService from '../services/taskService';

export interface TaskSlice {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;

  fetchTasks: () => Promise<void>;
  addTask: (input: CreateTaskInput) => Promise<void>;
  editTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  moveTask: (id: string, status: TaskStatus) => Promise<void>;
  reorderTask: (taskId: string, overTaskId: string) => void;
  bulkMarkDone: (ids: string[]) => Promise<void>;
}

export const createTaskSlice: StateCreator<TaskSlice> = (set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskService.fetchTasks();
      set({ tasks, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  addTask: async (input) => {
    const optimisticTask: Task = {
      ...input,
      id: `temp-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    // Optimistic update
    set((state) => ({ tasks: [...state.tasks, optimisticTask] }));

    try {
      const created = await taskService.createTask(input);
      set((state) => ({
        tasks: state.tasks.map((t) => (t.id === optimisticTask.id ? created : t)),
      }));
    } catch (err) {
      // Rollback
      set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== optimisticTask.id),
        error: (err as Error).message,
      }));
    }
  },

  editTask: async (id, input) => {
    const previousTasks = get().tasks;

    // Optimistic update
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...input } : t)),
    }));

    try {
      await taskService.updateTask(id, input);
    } catch (err) {
      // Rollback
      set({ tasks: previousTasks, error: (err as Error).message });
    }
  },

  removeTask: async (id) => {
    const previousTasks = get().tasks;

    // Optimistic update
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
    }));

    try {
      await taskService.deleteTask(id);
    } catch (err) {
      // Rollback
      set({ tasks: previousTasks, error: (err as Error).message });
    }
  },

  moveTask: async (id, status) => {
    const previousTasks = get().tasks;

    // Optimistic update
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
    }));

    try {
      await taskService.updateTask(id, { status });
    } catch (err) {
      // Rollback
      set({ tasks: previousTasks, error: (err as Error).message });
    }
  },

  reorderTask: (taskId, overTaskId) => {
    const prev = get().tasks;
    const task = prev.find((t) => t.id === taskId);
    if (!task) return;

    const status = task.status;
    const columnTasks = prev.filter((t) => t.status === status);
    const oldIndex = columnTasks.findIndex((t) => t.id === taskId);
    const newIndex = columnTasks.findIndex((t) => t.id === overTaskId);
    if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

    // Reorder within column
    const reordered = [...columnTasks];
    const [moved] = reordered.splice(oldIndex, 1);
    reordered.splice(newIndex, 0, moved);

    // Rebuild full array preserving other columns
    let colIdx = 0;
    const newTasks = prev.map((t) => (t.status === status ? reordered[colIdx++] : t));

    set({ tasks: newTasks });
    taskService.reorderTasks(newTasks);
  },

  bulkMarkDone: async (ids) => {
    const previousTasks = get().tasks;

    // Optimistic update
    set((state) => ({
      tasks: state.tasks.map((t) =>
        ids.includes(t.id) ? { ...t, status: 'done' as TaskStatus } : t
      ),
    }));

    try {
      await Promise.all(ids.map((id) => taskService.updateTask(id, { status: 'done' })));
    } catch (err) {
      // Rollback
      set({ tasks: previousTasks, error: (err as Error).message });
    }
  },
});
