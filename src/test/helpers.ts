import type { Task, CreateTaskInput } from '../types';

export function createMockTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Test Task',
    description: 'Test description',
    status: 'todo',
    priority: 'medium',
    createdAt: '2026-03-20T10:00:00.000Z',
    ...overrides,
  };
}

export function createMockInput(overrides: Partial<CreateTaskInput> = {}): CreateTaskInput {
  return {
    title: 'New Task',
    description: 'New task description',
    status: 'todo',
    priority: 'medium',
    ...overrides,
  };
}
