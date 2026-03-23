import { memo } from 'react';
import { useTotalCount, useCompletedCount } from '../../hooks/useSelectors';
import styles from './TaskStats.module.scss';

export const TaskStats = memo(function TaskStats() {
  const total = useTotalCount();
  const completed = useCompletedCount();
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className={styles.stats} role="region" aria-label="Task statistics">
      <div className={styles.stat}>
        <span className={styles.statLabel}>Total Tasks</span>
        <span className={styles.statValue}>{total}</span>
      </div>
      <div className={styles.stat}>
        <span className={styles.statLabel}>Completed</span>
        <span className={styles.statValue}>{completed}</span>
      </div>
      <div className={styles.progressContainer}>
        <div className={styles.progressBar} role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.progressFill} style={{ width: `${percentage}%` }} />
        </div>
        <span className={styles.progressLabel}>{percentage}% complete</span>
      </div>
    </div>
  );
});
