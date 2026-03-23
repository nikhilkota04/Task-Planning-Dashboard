import { useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
  type DragOverEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useState } from 'react';
import { ClipboardList, ArrowDown } from 'lucide-react';
import type { Task, TaskStatus } from '../../types';
import { STATUS_LABELS, STATUS_OPTIONS } from '../../types';
import { TaskCard } from '../TaskCard';
import { EmptyState } from '../ui';
import { useTasksByStatus, useTaskActions } from '../../hooks/useSelectors';
import styles from './TaskBoard.module.scss';

interface TaskBoardProps {
  onEditTask: (task: Task) => void;
  selectedIds: string[];
  onSelect: (id: string, selected: boolean) => void;
}

function Column({
  status,
  onEditTask,
  selectedIds,
  onSelect,
  isHighlighted,
}: {
  status: TaskStatus;
  onEditTask: (task: Task) => void;
  selectedIds: string[];
  onSelect: (id: string, selected: boolean) => void;
  isHighlighted: boolean;
}) {
  const tasks = useTasksByStatus(status);

  const { setNodeRef } = useDroppable({
    id: `column-${status}`,
    data: { status },
  });

  return (
    <div
      className={`${styles.column} ${isHighlighted ? styles['column--over'] : ''}`}
      role="region"
      aria-label={`${STATUS_LABELS[status]} tasks`}
    >
      <div className={styles.columnHeader}>
        <div className={styles.columnTitle}>
          <span className={`${styles.columnDot} ${styles[`columnDot--${status}`]}`} />
          {STATUS_LABELS[status]}
        </div>
        <span className={styles.columnCount}>{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={`${styles.columnBody} ${isHighlighted ? styles['columnBody--over'] : ''}`}
        >
          {tasks.length === 0 && !isHighlighted ? (
            <EmptyState
              icon={<ClipboardList size={32} />}
              title="No tasks"
              description="Drag a task here or create a new one"
            />
          ) : (
            tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEditTask}
                isSelected={selectedIds.includes(task.id)}
                onSelect={onSelect}
              />
            ))
          )}
          {isHighlighted && (
            <div className={styles.dropPlaceholder}>
              <ArrowDown size={16} />
              Drop here
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}

function resolveTargetStatus(data: Record<string, unknown> | undefined): TaskStatus | null {
  if (!data) return null;
  // Dropped on column droppable
  if (data.status) return data.status as TaskStatus;
  // Dropped on a task card — use the task's status
  const task = data.task as Task | undefined;
  if (task) return task.status;
  return null;
}

export function TaskBoard({ onEditTask, selectedIds, onSelect }: TaskBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [overColumn, setOverColumn] = useState<TaskStatus | null>(null);
  const { moveTask, reorderTask } = useTaskActions();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    if (task) setActiveTask(task);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { over } = event;
    if (!over) {
      setOverColumn(null);
      return;
    }
    const status = resolveTargetStatus(over.data.current as Record<string, unknown> | undefined);
    setOverColumn(status);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null);
      setOverColumn(null);
      const { active, over } = event;
      if (!over) return;

      const activeId = active.id as string;
      const activeTaskData = active.data.current?.task as Task | undefined;
      if (!activeTaskData) return;

      const overTask = over.data.current?.task as Task | undefined;
      const targetStatus = resolveTargetStatus(over.data.current as Record<string, unknown> | undefined);

      if (overTask && overTask.status === activeTaskData.status && overTask.id !== activeId) {
        // Same column — reorder
        reorderTask(activeId, overTask.id);
      } else if (targetStatus && targetStatus !== activeTaskData.status) {
        // Different column — move
        moveTask(activeId, targetStatus);
      }
    },
    [moveTask, reorderTask]
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className={styles.board}>
        {STATUS_OPTIONS.map((status) => (
          <Column
            key={status}
            status={status}
            onEditTask={onEditTask}
            selectedIds={selectedIds}
            onSelect={onSelect}
            isHighlighted={overColumn === status && activeTask?.status !== status}
          />
        ))}
      </div>

      <DragOverlay>
        {activeTask && (
          <TaskCard
            task={activeTask}
            onEdit={() => {}}
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}
