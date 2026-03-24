import { useAppStore } from '../../store';
import * as taskService from '../../services/taskService';
import { createMockTask, createMockInput } from '../../test/helpers';
import type { Task } from '../types';

vi.mock('../../services/taskService');

const mockedService = vi.mocked(taskService);

function resetStore(tasks: Task[] = []) {
  useAppStore.setState({ tasks, isLoading: false, error: null });
}

describe('taskSlice', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  describe('fetchTasks', () => {
    it('sets tasks from service', async () => {
      const tasks = [createMockTask({ id: '1' }), createMockTask({ id: '2' })];
      mockedService.fetchTasks.mockResolvedValue(tasks);

      await useAppStore.getState().fetchTasks();

      expect(useAppStore.getState().tasks).toEqual(tasks);
      expect(useAppStore.getState().isLoading).toBe(false);
    });

    it('sets error on failure', async () => {
      mockedService.fetchTasks.mockRejectedValue(new Error('Network error'));

      await useAppStore.getState().fetchTasks();

      expect(useAppStore.getState().error).toBe('Network error');
      expect(useAppStore.getState().isLoading).toBe(false);
    });
  });

  describe('addTask', () => {
    it('adds task optimistically, then replaces with server response', async () => {
      const input = createMockInput({ title: 'New task' });
      const serverTask = createMockTask({ id: 'server-1', title: 'New task' });
      mockedService.createTask.mockResolvedValue(serverTask);

      await useAppStore.getState().addTask(input);

      const tasks = useAppStore.getState().tasks;
      expect(tasks).toHaveLength(1);
      expect(tasks[0].id).toBe('server-1');
    });

    it('rolls back on failure', async () => {
      const input = createMockInput();
      mockedService.createTask.mockRejectedValue(new Error('Create failed'));

      await useAppStore.getState().addTask(input);

      expect(useAppStore.getState().tasks).toHaveLength(0);
      expect(useAppStore.getState().error).toBe('Create failed');
    });
  });

  describe('editTask', () => {
    it('updates task optimistically', async () => {
      const task = createMockTask({ id: 'e1', title: 'Old' });
      resetStore([task]);
      mockedService.updateTask.mockResolvedValue({ ...task, title: 'Updated' });

      await useAppStore.getState().editTask('e1', { title: 'Updated' });

      expect(useAppStore.getState().tasks[0].title).toBe('Updated');
    });

    it('rolls back on failure', async () => {
      const task = createMockTask({ id: 'e1', title: 'Original' });
      resetStore([task]);
      mockedService.updateTask.mockRejectedValue(new Error('Update failed'));

      await useAppStore.getState().editTask('e1', { title: 'Changed' });

      expect(useAppStore.getState().tasks[0].title).toBe('Original');
      expect(useAppStore.getState().error).toBe('Update failed');
    });
  });

  describe('removeTask', () => {
    it('removes task optimistically', async () => {
      const task = createMockTask({ id: 'r1' });
      resetStore([task]);
      mockedService.deleteTask.mockResolvedValue(undefined);

      await useAppStore.getState().removeTask('r1');

      expect(useAppStore.getState().tasks).toHaveLength(0);
    });

    it('rolls back on failure', async () => {
      const task = createMockTask({ id: 'r1' });
      resetStore([task]);
      mockedService.deleteTask.mockRejectedValue(new Error('Delete failed'));

      await useAppStore.getState().removeTask('r1');

      expect(useAppStore.getState().tasks).toHaveLength(1);
      expect(useAppStore.getState().error).toBe('Delete failed');
    });
  });

  describe('moveTask', () => {
    it('changes task status optimistically', async () => {
      const task = createMockTask({ id: 'm1', status: 'todo' });
      resetStore([task]);
      mockedService.updateTask.mockResolvedValue({ ...task, status: 'in_progress' });

      await useAppStore.getState().moveTask('m1', 'in_progress');

      expect(useAppStore.getState().tasks[0].status).toBe('in_progress');
    });

    it('rolls back on failure', async () => {
      const task = createMockTask({ id: 'm1', status: 'todo' });
      resetStore([task]);
      mockedService.updateTask.mockRejectedValue(new Error('Move failed'));

      await useAppStore.getState().moveTask('m1', 'done');

      expect(useAppStore.getState().tasks[0].status).toBe('todo');
    });
  });

  describe('reorderTask', () => {
    it('reorders tasks within the same column', () => {
      const t1 = createMockTask({ id: 'a', title: 'First', status: 'todo' });
      const t2 = createMockTask({ id: 'b', title: 'Second', status: 'todo' });
      const t3 = createMockTask({ id: 'c', title: 'Other column', status: 'done' });
      resetStore([t1, t2, t3]);

      useAppStore.getState().reorderTask('a', 'b');

      const tasks = useAppStore.getState().tasks;
      const todos = tasks.filter((t) => t.status === 'todo');
      expect(todos[0].id).toBe('b');
      expect(todos[1].id).toBe('a');
      // Other column untouched
      expect(tasks.find((t) => t.status === 'done')?.id).toBe('c');
    });

    it('does nothing when task is not found', () => {
      const t1 = createMockTask({ id: 'a' });
      resetStore([t1]);

      useAppStore.getState().reorderTask('nonexistent', 'a');

      expect(useAppStore.getState().tasks).toEqual([t1]);
    });
  });

  describe('bulkMarkDone', () => {
    it('marks multiple tasks as done', async () => {
      const t1 = createMockTask({ id: 'b1', status: 'todo' });
      const t2 = createMockTask({ id: 'b2', status: 'in_progress' });
      resetStore([t1, t2]);
      mockedService.updateTask.mockResolvedValue(createMockTask({ status: 'done' }));

      await useAppStore.getState().bulkMarkDone(['b1', 'b2']);

      const tasks = useAppStore.getState().tasks;
      expect(tasks.every((t) => t.status === 'done')).toBe(true);
    });
  });
});

describe('filterSlice', () => {
  beforeEach(() => {
    useAppStore.setState({
      filters: { search: '', status: 'all', priority: 'all' },
    });
  });

  it('sets search filter', () => {
    useAppStore.getState().setSearchFilter('hello');
    expect(useAppStore.getState().filters.search).toBe('hello');
  });

  it('sets status filter', () => {
    useAppStore.getState().setStatusFilter('done');
    expect(useAppStore.getState().filters.status).toBe('done');
  });

  it('sets priority filter', () => {
    useAppStore.getState().setPriorityFilter('high');
    expect(useAppStore.getState().filters.priority).toBe('high');
  });

  it('clears all filters', () => {
    useAppStore.getState().setSearchFilter('test');
    useAppStore.getState().setStatusFilter('done');
    useAppStore.getState().setPriorityFilter('high');

    useAppStore.getState().clearFilters();

    expect(useAppStore.getState().filters).toEqual({
      search: '',
      status: 'all',
      priority: 'all',
    });
  });
});
