import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '../Header';

describe('Header', () => {
  const defaultProps = {
    theme: 'light' as const,
    onToggleTheme: vi.fn(),
    onCreateTask: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the app title', () => {
    render(<Header {...defaultProps} />);
    expect(screen.getByText('Task Planning Dashboard')).toBeInTheDocument();
  });

  it('renders the New Task button', () => {
    render(<Header {...defaultProps} />);
    expect(screen.getByText('New Task')).toBeInTheDocument();
  });

  it('calls onCreateTask when New Task button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...defaultProps} />);

    await user.click(screen.getByText('New Task'));
    expect(defaultProps.onCreateTask).toHaveBeenCalledOnce();
  });

  it('shows Switch to dark mode label in light mode', () => {
    render(<Header {...defaultProps} theme="light" />);
    expect(screen.getByLabelText('Switch to dark mode')).toBeInTheDocument();
  });

  it('shows Switch to light mode label in dark mode', () => {
    render(<Header {...defaultProps} theme="dark" />);
    expect(screen.getByLabelText('Switch to light mode')).toBeInTheDocument();
  });

  it('calls onToggleTheme when theme button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header {...defaultProps} />);

    await user.click(screen.getByLabelText('Switch to dark mode'));
    expect(defaultProps.onToggleTheme).toHaveBeenCalledOnce();
  });
});
