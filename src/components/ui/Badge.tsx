import { memo } from 'react';
import styles from './Badge.module.scss';

interface BadgeProps {
  variant: string;
  children: string;
}

export const Badge = memo(function Badge({ variant, children }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[`badge--${variant}`]}`}>
      {children}
    </span>
  );
});
