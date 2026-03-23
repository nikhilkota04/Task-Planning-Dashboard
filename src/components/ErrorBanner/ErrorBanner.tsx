import { AlertTriangle, X } from 'lucide-react';
import { Button } from '../ui';
import styles from './ErrorBanner.module.scss';

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className={styles.banner} role="alert">
      <AlertTriangle size={18} />
      <span className={styles.message}>{message}</span>
      <Button variant="ghost" size="icon" onClick={onDismiss} aria-label="Dismiss error">
        <X size={16} />
      </Button>
    </div>
  );
}
