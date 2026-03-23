import styles from './Spinner.module.scss';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export function Spinner({ size = 'md', label }: SpinnerProps) {
  return (
    <div className={styles.container} role="status">
      <div className={`${styles.spinner} ${styles[`spinner--${size}`]}`} />
      {label && <p>{label}</p>}
      <span className="sr-only">{label ?? 'Loading...'}</span>
    </div>
  );
}
