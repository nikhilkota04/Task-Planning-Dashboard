import { render, screen } from '@testing-library/react';
import { TaskStats } from '../TaskStats';

// Mock the selector hooks
let mockTotal = 0;
let mockCompleted = 0;
vi.mock('../../hooks/useSelectors', () => ({
  useTotalCount: () => mockTotal,
  useCompletedCount: () => mockCompleted,
}));

describe('TaskStats', () => {
  it('shows zero counts when no tasks', () => {
    mockTotal = 0;
    mockCompleted = 0;
    render(<TaskStats />);

    const values = screen.getAllByText('0');
    expect(values.length).toBe(2);
    expect(screen.getByText('0% complete')).toBeInTheDocument();
  });

  it('shows correct counts and percentage', () => {
    mockTotal = 8;
    mockCompleted = 2;
    render(<TaskStats />);

    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('25% complete')).toBeInTheDocument();
  });

  it('shows 100% when all tasks are completed', () => {
    mockTotal = 5;
    mockCompleted = 5;
    render(<TaskStats />);

    expect(screen.getByText('100% complete')).toBeInTheDocument();
  });

  it('renders the progress bar with correct aria attributes', () => {
    mockTotal = 10;
    mockCompleted = 3;
    render(<TaskStats />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '30');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });
});
