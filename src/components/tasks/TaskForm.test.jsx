import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { TaskForm } from './TaskForm.jsx';

function setup(props = {}) {
  const onSubmit = vi.fn();
  const onCancel = vi.fn();
  render(<TaskForm onSubmit={onSubmit} onCancel={onCancel} {...props} />);
  return { user: userEvent.setup(), onSubmit, onCancel };
}

describe('TaskForm', () => {
  it('shows inline errors and focuses the first invalid field', async () => {
    const { user, onSubmit } = setup();
    await user.click(screen.getByRole('button', { name: 'Add task' }));

    const title = screen.getByLabelText(/Title/);
    expect(screen.getByText('Give your task a title.')).toBeInTheDocument();
    expect(screen.getByText('Pick a due date.')).toBeInTheDocument();
    expect(title).toHaveAttribute('aria-invalid', 'true');
    expect(title).toHaveAccessibleDescription('Give your task a title.');
    expect(title).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('clears an error as soon as the field is fixed', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    await user.type(screen.getByLabelText(/Title/), 'Walk the dog');
    expect(screen.queryByText('Give your task a title.')).not.toBeInTheDocument();
  });

  it('submits clean values with a combined dueAt', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/Title/), 'Pay rent');
    await user.type(screen.getByLabelText(/Due date/), '2030-01-15');
    await user.type(screen.getByLabelText(/Time/), '09:30');
    await user.selectOptions(screen.getByLabelText('Priority'), 'high');
    await user.type(screen.getByLabelText(/Category/), 'Home');
    await user.click(screen.getByRole('button', { name: 'Add task' }));

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Pay rent',
      description: '',
      dueAt: new Date(2030, 0, 15, 9, 30).toISOString(),
      priority: 'high',
      category: 'Home',
    });
  });

  it('fills in an existing task when editing', () => {
    const task = {
      id: 't1',
      title: 'Existing',
      description: 'Notes',
      dueAt: new Date(2030, 0, 15, 9, 30).toISOString(),
      priority: 'low',
      category: 'Work',
      status: 'active',
    };
    setup({ task });
    expect(screen.getByLabelText(/Title/)).toHaveValue('Existing');
    expect(screen.getByLabelText(/Due date/)).toHaveValue('2030-01-15');
    expect(screen.getByLabelText(/Time/)).toHaveValue('09:30');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  });

  it('calls onCancel', async () => {
    const { user, onCancel, onSubmit } = setup();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('warns (but allows) a new task in the past', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/Title/), 'Log yesterday');
    await user.type(screen.getByLabelText(/Due date/), '2001-01-01');
    expect(screen.getByRole('note')).toHaveTextContent(/in the past/);
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(onSubmit).toHaveBeenCalled();
  });
});
