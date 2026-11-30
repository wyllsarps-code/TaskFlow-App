import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { format } from 'date-fns';
import App from './App.jsx';

const today = () => format(new Date(), 'yyyy-MM-dd');

async function addTask(user, { title, date = today(), priority }) {
  await user.click(screen.getByRole('button', { name: /New task/ }));
  const dialog = screen.getByRole('dialog', { name: 'New task' });
  await user.type(within(dialog).getByLabelText(/Title/), title);
  await user.type(within(dialog).getByLabelText(/Due date/), date);
  if (priority) await user.selectOptions(within(dialog).getByLabelText('Priority'), priority);
  await user.click(within(dialog).getByRole('button', { name: 'Add task' }));
}

// Integration tests: drive the real app the way a user would.
describe('App', () => {
  it('opens on Today with a friendly empty state', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'TaskFlow' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Today/, selected: true })).toBeInTheDocument();
    expect(screen.getByText('Nothing due today')).toBeInTheDocument();
  });

  it('adds, completes, edits and deletes a task', async () => {
    const user = userEvent.setup();
    render(<App />);

    await addTask(user, { title: 'Buy groceries' });
    expect(screen.getByRole('status')).toHaveTextContent('"Buy groceries" added.');

    // Edit
    await user.click(screen.getByRole('button', { name: 'Edit Buy groceries' }));
    const editDialog = screen.getByRole('dialog', { name: 'Edit task' });
    const title = within(editDialog).getByLabelText(/Title/);
    await user.clear(title);
    await user.type(title, 'Buy vegetables');
    await user.click(within(editDialog).getByRole('button', { name: 'Save changes' }));

    // Complete: it leaves Today and appears in Completed
    await user.click(screen.getByRole('checkbox', { name: 'Buy vegetables' }));
    expect(screen.getByRole('status')).toHaveTextContent('"Buy vegetables" completed.');
    expect(screen.getByText('Nothing due today')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Completed/ }));
    expect(screen.getByRole('checkbox', { name: 'Buy vegetables' })).toBeChecked();

    // Delete needs a second click to confirm
    await user.click(screen.getByRole('button', { name: 'Delete Buy vegetables' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete Buy vegetables' }));
    expect(screen.getByText('Nothing completed yet')).toBeInTheDocument();
  });

  it('switches views with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('tab', { name: /Today/ }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: /Upcoming/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /Upcoming/ })).toHaveFocus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: /Completed/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('searches, filters and clears', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, { title: 'Write report', priority: 'high' });
    await addTask(user, { title: 'Water plants', priority: 'low' });

    await user.type(screen.getByLabelText('Search'), 'report');
    expect(screen.getByRole('checkbox', { name: 'Write report' })).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Water plants' })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Priority'), 'low');
    expect(screen.getByText('No matching tasks')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear search and filters' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(2);
  });

  it('keeps tasks after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await addTask(user, { title: 'Remember me' });
    unmount();

    render(<App />);
    expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeInTheDocument();
  });
});
