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
}: {
  status: TaskStatus;
  onEditTask: (task: Task) => void;
  selectedIds: string[];
  onSelect: (id: string, selected: boolean) => void;
}) {
  const tasks = useTasksByStatus(status);

  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status}`,
    data: { status },
  });

  return (
    <div
      className={`${styles.column} ${isOver ? styles['column--over'] : ''}`}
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
          className={`${styles.columnBody} ${isOver ? styles['columnBody--over'] : ''}`}
        >
          {tasks.length === 0 && !isOver ? (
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
          {isOver && (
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

export function TaskBoard({ onEditTask, selectedIds, onSelect }: TaskBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const { moveTask } = useTaskActions();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined;
    if (task) setActiveTask(task);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null);
      const { active, over } = event;
      if (!over) return;

      const activeId = active.id as string;
      const overId = over.id as string;

      // Check if dropped over a status column or a task in another column
      const overTask = over.data.current?.task as Task | undefined;
      const activeTaskData = active.data.current?.task as Task | undefined;

      if (!activeTaskData) return;

      let targetStatus: TaskStatus | null = null;

      // Check if dropped on a column droppable (column-todo, column-in_progress, column-done)
      const overColumnStatus = over.data.current?.status as TaskStatus | undefined;
      if (overColumnStatus) {
        targetStatus = overColumnStatus;
      } else if (overTask) {
        targetStatus = overTask.status;
      }

      if (targetStatus && targetStatus !== activeTaskData.status) {
        moveTask(activeId, targetStatus);
      }
    },
    [moveTask]
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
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
