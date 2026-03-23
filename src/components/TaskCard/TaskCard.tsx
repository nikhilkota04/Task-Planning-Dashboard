import { memo, useState, useCallback } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Trash2, Calendar } from 'lucide-react';
import type { Task } from '../../types';
import { PRIORITY_LABELS } from '../../types';
import { Badge, Button } from '../ui';
import { ConfirmDialog } from '../ConfirmDialog';
import { useTaskActions } from '../../hooks/useSelectors';
import styles from './TaskCard.module.scss';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  isSelected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
}

export const TaskCard = memo(function TaskCard({ task, onEdit, isSelected, onSelect }: TaskCardProps) {
  const [showDelete, setShowDelete] = useState(false);
  const [justDone, setJustDone] = useState(false);
  const { editTask, removeTask } = useTaskActions();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleToggleComplete = useCallback(() => {
    const newStatus = task.status === 'done' ? 'todo' : 'done';
    if (newStatus === 'done') {
      setJustDone(true);
      setTimeout(() => setJustDone(false), 400);
    }
    editTask(task.id, { status: newStatus });
  }, [task.id, task.status, editTask]);

  const handleDelete = useCallback(() => {
    removeTask(task.id);
    setShowDelete(false);
  }, [task.id, removeTask]);

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  const handleCardClick = useCallback(() => {
    if (onSelect) {
      onSelect(task.id, !isSelected);
    }
  }, [task.id, isSelected, onSelect]);

  const cardClasses = [
    styles.card,
    isDragging ? styles['card--dragging'] : '',
    isSelected ? styles['card--selected'] : '',
    task.status === 'done' ? styles['card--done'] : '',
    justDone ? styles['card--justDone'] : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={cardClasses}
        {...attributes}
        {...listeners}
        role="article"
        aria-label={`Task: ${task.title}`}
        aria-selected={isSelected}
        onClick={handleCardClick}
      >
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <input
              type="checkbox"
              className={styles.checkbox}
              checked={task.status === 'done'}
              onChange={handleToggleComplete}
              aria-label={`Mark "${task.title}" as ${task.status === 'done' ? 'incomplete' : 'complete'}`}
              onClick={(e) => e.stopPropagation()}
            />
            <span className={styles.title}>{task.title}</span>
          </div>
          <div className={styles.actions}>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); onEdit(task); }}
              aria-label={`Edit "${task.title}"`}
            >
              <Pencil size={14} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); setShowDelete(true); }}
              aria-label={`Delete "${task.title}"`}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        </div>

        {task.description && (
          <p className={styles.description}>{task.description}</p>
        )}

        <div className={styles.meta}>
          <Badge variant={task.priority}>{PRIORITY_LABELS[task.priority]}</Badge>
          {task.dueDate && (
            <span className={`${styles.dueDate} ${isOverdue ? styles['dueDate--overdue'] : ''}`}>
              <Calendar size={12} />
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDelete}
        onClose={() => setShowDelete(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${task.title}"? This action cannot be undone.`}
      />
    </>
  );
});
