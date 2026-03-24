import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskCard } from '../TaskCard';
import { createMockTask } from '../../test/helpers';

// Mock @dnd-kit/sortable
vi.mock('@dnd-kit/sortable', () => ({
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  }),
}));

vi.mock('@dnd-kit/utilities', () => ({
  CSS: { Transform: { toString: () => undefined } },
}));

// Mock the useTaskActions hook
const mockEditTask = vi.fn();
const mockRemoveTask = vi.fn();
vi.mock('../../hooks/useSelectors', () => ({
  useTaskActions: () => ({
    editTask: mockEditTask,
    removeTask: mockRemoveTask,
  }),
}));

describe('TaskCard', () => {
  const defaultProps = {
    task: createMockTask({ id: 'tc1', title: 'Test card', description: 'A description' }),
    onEdit: vi.fn(),
    isSelected: false,
    onSelect: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the task title', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText('Test card')).toBeInTheDocument();
  });

  it('renders the task description', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText('A description')).toBeInTheDocument();
  });

  it('renders priority badge', () => {
    render(<TaskCard {...defaultProps} />);
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('calls onEdit when edit button is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskCard {...defaultProps} />);

    await user.click(screen.getByLabelText('Edit "Test card"'));
    expect(defaultProps.onEdit).toHaveBeenCalledWith(defaultProps.task);
  });

  it('shows confirm dialog when delete button is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskCard {...defaultProps} />);

    await user.click(screen.getByLabelText('Delete "Test card"'));
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
  });

  it('toggles task status via checkbox', async () => {
    const user = userEvent.setup();
    render(<TaskCard {...defaultProps} />);

    const checkbox = screen.getByRole('checkbox');
    await user.click(checkbox);
    expect(mockEditTask).toHaveBeenCalledWith('tc1', { status: 'done' });
  });

  it('checkbox is checked when task status is done', () => {
    const doneTask = createMockTask({ id: 'tc2', title: 'Done task', status: 'done' });
    render(<TaskCard {...defaultProps} task={doneTask} />);

    const checkbox = screen.getByRole('checkbox');
    expect(checkbox).toBeChecked();
  });

  it('calls onSelect when card is clicked', async () => {
    const user = userEvent.setup();
    render(<TaskCard {...defaultProps} />);

    await user.click(screen.getByRole('article'));
    expect(defaultProps.onSelect).toHaveBeenCalledWith('tc1', true);
  });

  it('has selected class when isSelected is true', () => {
    render(<TaskCard {...defaultProps} isSelected={true} />);
    const card = screen.getByRole('article');
    expect(card.className).toContain('selected');
  });

  it('shows due date when present', () => {
    const task = createMockTask({
      id: 'tc3',
      title: 'With date',
      dueDate: '2026-04-01',
    });
    render(<TaskCard {...defaultProps} task={task} />);
    expect(screen.getByText(/2026/)).toBeInTheDocument();
  });
});
