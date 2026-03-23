import { useEffect, useState, useCallback } from 'react';
import type { Task } from './types';
import { useIsLoading, useError, useTaskActions } from './hooks/useSelectors';
import { useTheme } from './hooks/useTheme';
import { Header } from './components/Header';
import { TaskStats } from './components/TaskStats';
import { TaskFilters } from './components/TaskFilters';
import { TaskBoard } from './components/TaskBoard';
import { TaskForm } from './components/TaskForm';
import { ErrorBanner } from './components/ErrorBanner';
import { Spinner } from './components/ui';
import { useAppStore } from './store';
import styles from './App.module.scss';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const isLoading = useIsLoading();
  const error = useError();
  const { fetchTasks } = useTaskActions();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = useCallback(() => {
    setEditingTask(null);
    setIsFormOpen(true);
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingTask(null);
  }, []);

  const handleSelect = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) =>
      selected ? [...prev, id] : prev.filter((i) => i !== id)
    );
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  const dismissError = useCallback(() => {
    useAppStore.setState({ error: null });
  }, []);

  return (
    <div className={styles.app}>
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onCreateTask={handleCreateTask}
      />

      {error && <ErrorBanner message={error} onDismiss={dismissError} />}

      <main className={styles.main}>
        {isLoading ? (
          <Spinner size="lg" label="Loading tasks..." />
        ) : (
          <>
            <TaskStats />
            <TaskFilters
              selectedIds={selectedIds}
              onClearSelection={handleClearSelection}
            />
            <TaskBoard
              onEditTask={handleEditTask}
              selectedIds={selectedIds}
              onSelect={handleSelect}
            />
          </>
        )}
      </main>

      <TaskForm
        key={editingTask?.id ?? 'new'}
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        task={editingTask}
      />
    </div>
  );
}
