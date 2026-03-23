import { Sun, Moon, Plus, LayoutDashboard } from 'lucide-react';
import { Button } from '../ui';
import styles from './Header.module.scss';

interface HeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onCreateTask: () => void;
}

export function Header({ theme, onToggleTheme, onCreateTask }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <LayoutDashboard size={28} className={styles.logo} aria-hidden="true" />
        <h1 className={styles.title}>Task Planning Dashboard</h1>
      </div>
      <div className={styles.right}>
        <button
          className={styles.themeToggle}
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <Button onClick={onCreateTask}>
          <Plus size={18} />
          New Task
        </Button>
      </div>
    </header>
  );
}
