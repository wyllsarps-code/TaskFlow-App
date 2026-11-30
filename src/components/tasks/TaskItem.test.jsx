import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { makeTask, renderWithTasks } from '../../test/helpers.js';
import { useTasksContext } from '../../context/TasksContext.js';
import { TaskItem } from './TaskItem.jsx';

const NOW = new Date(2030, 0, 15, 12, 0); // Jan 15 2030, noon

// TaskItem reads its task from props, but its actions come from context.
// This small wrapper renders the *live* task from context so we can see changes.
function LiveTaskItem({ id, onEdit = () => {} }) {
  const { tasks } = useTasksContext();
  const task = tasks.find((t) => t.id === id);
  return task ? (
    <ul>
      <TaskItem task={task} now={NOW} onEdit={onEdit} />
    </ul>
  ) : (
    <p>Task gone</p>
  );
}

describe('TaskItem', () => {
  it('shows title, description, due date, priority and category', () => {
    const task = makeTask({
      id: 't1',
      title: 'Pay rent',
      description: 'Bank transfer',
      priority: 'high',
      category: 'Home',
      dueAt: new Date(2030, 0, 15, 17, 0).toISOString(),
    });
    renderWithTasks(<LiveTaskItem id="t1" />, { tasks: [task] });

    expect(screen.getByRole('checkbox', { name: 'Pay rent' })).not.toBeChecked();
    expect(screen.getByText('Bank transfer')).toBeInTheDocument();
    expect(screen.getByText('Today, 5:00 PM')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('#Home')).toBeInTheDocument();
    expect(screen.queryByText('Overdue')).not.toBeInTheDocument();
  });

  it('flags overdue tasks with text, not just colour', () => {
    const task = makeTask({ id: 't1', dueAt: new Date(2030, 0, 15, 8, 0).toISOString() });
    renderWithTasks(<LiveTaskItem id="t1" />, { tasks: [task] });
    expect(screen.getByText(/Overdue/)).toBeInTheDocument();
  });

  it('does not flag completed tasks as overdue, and can reopen them', async () => {
    const user = userEvent.setup();
    const task = makeTask({
      id: 't1',
      title: 'Old task',
      status: 'completed',
      completedAt: NOW.toISOString(),
      dueAt: new Date(2030, 0, 10, 8, 0).toISOString(),
    });
    renderWithTasks(<LiveTaskItem id="t1" />, { tasks: [task] });

    const checkbox = screen.getByRole('checkbox', { name: 'Old task' });
    expect(checkbox).toBeChecked();
    expect(screen.queryByText(/Overdue/)).not.toBeInTheDocument();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it('toggles when the title (the checkbox label) is clicked', async () => {
    const user = userEvent.setup();
    renderWithTasks(<LiveTaskItem id="t1" />, {
      tasks: [makeTask({ id: 't1', title: 'Click me' })],
    });
    await user.click(screen.getByText('Click me'));
    expect(screen.getByRole('checkbox', { name: 'Click me' })).toBeChecked();
  });

  it('calls onEdit with the task', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const task = makeTask({ id: 't1', title: 'Edit me' });
    renderWithTasks(<LiveTaskItem id="t1" onEdit={onEdit} />, { tasks: [task] });
    await user.click(screen.getByRole('button', { name: 'Edit Edit me' }));
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 't1' }));
  });

  it('only deletes after confirmation', async () => {
    const user = userEvent.setup();
    renderWithTasks(<LiveTaskItem id="t1" />, { tasks: [makeTask({ id: 't1', title: 'Bin me' })] });

    await user.click(screen.getByRole('button', { name: 'Delete Bin me' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('checkbox', { name: 'Bin me' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete Bin me' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete Bin me' }));
    expect(screen.getByText('Task gone')).toBeInTheDocument();
  });
});
