import { fetchTasks, createTask, updateTask, deleteTask, reorderTasks } from '../../services/taskService';
import { createMockTask, createMockInput } from '../../test/helpers';

describe('taskService', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function flush<T>(promise: Promise<T>): Promise<T> {
    await vi.advanceTimersByTimeAsync(500);
    return promise;
  }

  describe('fetchTasks', () => {
    it('returns seed tasks when localStorage is empty', async () => {
      const tasks = await flush(fetchTasks());
      expect(tasks.length).toBeGreaterThan(0);
      expect(tasks[0]).toHaveProperty('id');
      expect(tasks[0]).toHaveProperty('title');
    });

    it('returns stored tasks when available', async () => {
      const stored = [createMockTask({ id: 'stored-1', title: 'Stored' })];
      localStorage.setItem('task-planning-dashboard:tasks', JSON.stringify(stored));

      const tasks = await flush(fetchTasks());
      expect(tasks).toEqual(stored);
    });
  });

  describe('createTask', () => {
    it('creates a task with generated id and createdAt', async () => {
      const input = createMockInput({ title: 'Brand new task' });
      const task = await flush(createTask(input));

      expect(task.id).toBeDefined();
      expect(task.id).not.toMatch(/^temp-/);
      expect(task.title).toBe('Brand new task');
      expect(task.createdAt).toBeDefined();
    });

    it('persists the new task to localStorage', async () => {
      // Start with an empty tasks array
      localStorage.setItem('task-planning-dashboard:tasks', JSON.stringify([]));

      const input = createMockInput();
      await flush(createTask(input));

      const stored = JSON.parse(localStorage.getItem('task-planning-dashboard:tasks')!);
      expect(stored).toHaveLength(1);
      expect(stored[0].title).toBe(input.title);
    });
  });

  describe('updateTask', () => {
    it('updates the matching task', async () => {
      const existing = createMockTask({ id: 'u1', title: 'Old title' });
      localStorage.setItem('task-planning-dashboard:tasks', JSON.stringify([existing]));

      const updated = await flush(updateTask('u1', { title: 'New title' }));
      expect(updated.title).toBe('New title');
      expect(updated.id).toBe('u1');
    });

    it('throws when task is not found', async () => {
      localStorage.setItem('task-planning-dashboard:tasks', JSON.stringify([]));
      const promise = updateTask('missing', { title: 'x' });
      const assertion = expect(promise).rejects.toThrow('Task with id "missing" not found');
      await vi.advanceTimersByTimeAsync(500);
      await assertion;
    });
  });

  describe('deleteTask', () => {
    it('removes the task from storage', async () => {
      const tasks = [
        createMockTask({ id: 'd1' }),
        createMockTask({ id: 'd2' }),
      ];
      localStorage.setItem('task-planning-dashboard:tasks', JSON.stringify(tasks));

      await flush(deleteTask('d1'));

      const stored = JSON.parse(localStorage.getItem('task-planning-dashboard:tasks')!);
      expect(stored).toHaveLength(1);
      expect(stored[0].id).toBe('d2');
    });

    it('throws when task is not found', async () => {
      localStorage.setItem('task-planning-dashboard:tasks', JSON.stringify([]));
      const promise = deleteTask('missing');
      const assertion = expect(promise).rejects.toThrow('Task with id "missing" not found');
      await vi.advanceTimersByTimeAsync(500);
      await assertion;
    });
  });

  describe('reorderTasks', () => {
    it('persists the reordered array', async () => {
      const tasks = [
        createMockTask({ id: 'r2', title: 'Second' }),
        createMockTask({ id: 'r1', title: 'First' }),
      ];
      await flush(reorderTasks(tasks));

      const stored = JSON.parse(localStorage.getItem('task-planning-dashboard:tasks')!);
      expect(stored[0].id).toBe('r2');
      expect(stored[1].id).toBe('r1');
    });
  });
});
