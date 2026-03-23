import { v4 as uuidv4 } from 'uuid';
import type { Task, CreateTaskInput, UpdateTaskInput } from '../types';
import { loadFromStorage, saveToStorage } from '../utils/storage';
import { SEED_TASKS } from '../utils/seed';

const TASKS_KEY = 'tasks';
const SIMULATED_DELAY = 400;

function delay(ms: number = SIMULATED_DELAY): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getStoredTasks(): Task[] {
  return loadFromStorage<Task[]>(TASKS_KEY) ?? SEED_TASKS;
}

function persistTasks(tasks: Task[]): void {
  saveToStorage(TASKS_KEY, tasks);
}

export async function fetchTasks(): Promise<Task[]> {
  await delay();
  return getStoredTasks();
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  await delay();
  const tasks = getStoredTasks();
  const newTask: Task = {
    ...input,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  const updated = [...tasks, newTask];
  persistTasks(updated);
  return newTask;
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  await delay();
  const tasks = getStoredTasks();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) throw new Error(`Task with id "${id}" not found`);

  const updatedTask: Task = { ...tasks[index], ...input };
  const updated = [...tasks];
  updated[index] = updatedTask;
  persistTasks(updated);
  return updatedTask;
}

export async function deleteTask(id: string): Promise<void> {
  await delay();
  const tasks = getStoredTasks();
  const updated = tasks.filter((t) => t.id !== id);
  if (updated.length === tasks.length) throw new Error(`Task with id "${id}" not found`);
  persistTasks(updated);
}

export async function reorderTasks(tasks: Task[]): Promise<void> {
  await delay();
  persistTasks(tasks);
}
