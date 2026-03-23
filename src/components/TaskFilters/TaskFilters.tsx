import { useState, useEffect } from 'react';
import { Search, X, CheckSquare } from 'lucide-react';
import { STATUS_LABELS, PRIORITY_LABELS } from '../../types';
import type { TaskStatus, TaskPriority } from '../../types';
import { Select, Button } from '../ui';
import { useFilters, useFilterActions, useTaskActions } from '../../hooks/useSelectors';
import { useDebounce } from '../../hooks/useDebounce';
import styles from './TaskFilters.module.scss';

interface TaskFiltersProps {
  selectedIds: string[];
  onClearSelection: () => void;
}

export function TaskFilters({ selectedIds, onClearSelection }: TaskFiltersProps) {
  const filters = useFilters();
  const { setSearchFilter, setStatusFilter, setPriorityFilter, clearFilters } = useFilterActions();
  const { bulkMarkDone } = useTaskActions();

  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput);

  useEffect(() => {
    setSearchFilter(debouncedSearch);
  }, [debouncedSearch, setSearchFilter]);

  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    ...(['todo', 'in_progress', 'done'] as TaskStatus[]).map((s) => ({
      value: s,
      label: STATUS_LABELS[s],
    })),
  ];

  const priorityOptions = [
    { value: 'all', label: 'All Priorities' },
    ...(['low', 'medium', 'high'] as TaskPriority[]).map((p) => ({
      value: p,
      label: PRIORITY_LABELS[p],
    })),
  ];

  const hasActiveFilters = filters.search || filters.status !== 'all' || filters.priority !== 'all';

  const handleBulkDone = () => {
    bulkMarkDone(selectedIds);
    onClearSelection();
  };

  return (
    <div className={styles.filters} role="search" aria-label="Filter tasks">
      <div className={styles.searchWrapper}>
        <Search size={16} className={styles.searchIcon} aria-hidden="true" />
        <input
          type="search"
          className={`${styles.searchInput}`}
          placeholder="Search tasks..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-label="Search tasks by title"
          style={{
            width: '100%',
            padding: '8px 12px 8px 36px',
            backgroundColor: 'var(--color-bg-secondary)',
            border: '1px solid var(--color-border)',
            borderRadius: '8px',
            fontSize: '0.875rem',
            color: 'var(--color-text-primary)',
          }}
        />
      </div>

      <div className={styles.filterGroup}>
        <div className={styles.filterSelect}>
          <Select
            options={statusOptions}
            value={filters.status}
            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
            aria-label="Filter by status"
          />
        </div>
        <div className={styles.filterSelect}>
          <Select
            options={priorityOptions}
            value={filters.priority}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
            aria-label="Filter by priority"
          />
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearFilters();
              setSearchInput('');
            }}
          >
            <X size={14} />
            Clear
          </Button>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className={styles.bulkActions}>
          <span className={styles.selectedCount}>{selectedIds.length} selected</span>
          <Button variant="primary" size="sm" onClick={handleBulkDone}>
            <CheckSquare size={14} />
            Mark Done
          </Button>
          <Button variant="ghost" size="sm" onClick={onClearSelection}>
            Cancel
          </Button>
        </div>
      )}
    </div>
  );
}
