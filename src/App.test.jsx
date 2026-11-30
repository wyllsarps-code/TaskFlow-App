import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { format } from 'date-fns';
import { vi } from 'vitest';
import { makeTask, seedTasks } from './test/helpers.js';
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
  it('opens on Today with a welcome message for new users', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'TaskFlow' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Today/, selected: true })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByText('Welcome to TaskFlow')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add your first task' }));
    expect(screen.getByRole('dialog', { name: 'New task' })).toBeInTheDocument();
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
    expect(screen.getByText('Welcome to TaskFlow')).toBeInTheDocument();
  });

  it('keeps keyboard focus in a sensible place around deleting', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTask(user, { title: 'Focus test' });

    // Cancel puts focus back on the Delete button
    await user.click(screen.getByRole('button', { name: 'Delete Focus test' }));
    expect(screen.getByRole('button', { name: 'Confirm delete Focus test' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Delete Focus test' })).toHaveFocus();

    // Deleting moves focus to the list heading instead of losing it
    await user.click(screen.getByRole('button', { name: 'Delete Focus test' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete Focus test' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Today' })).toHaveFocus();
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

    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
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

  it('sorts by priority and by newest', async () => {
    const user = userEvent.setup();
    seedTasks([
      makeTask({ title: 'Low one', priority: 'low', createdAt: '2030-01-03T00:00:00.000Z' }),
      makeTask({ title: 'High one', priority: 'high', createdAt: '2030-01-01T00:00:00.000Z' }),
      makeTask({ title: 'Medium one', priority: 'medium', createdAt: '2030-01-02T00:00:00.000Z' }),
    ]);
    render(<App />);
    await user.click(screen.getByRole('tab', { name: /All/ }));
    const titles = () => screen.getAllByRole('checkbox').map((box) => box.labels[0].textContent);

    await user.selectOptions(screen.getByLabelText('Sort by'), 'priority');
    expect(titles()).toEqual(['High one', 'Medium one', 'Low one']);

    await user.selectOptions(screen.getByLabelText('Sort by'), 'createdAt');
    expect(titles()).toEqual(['Low one', 'Medium one', 'High one']);
  });

  it('offers the status filter only in the All view', async () => {
    const user = userEvent.setup();
    seedTasks([
      makeTask({ title: 'Open', category: 'Work' }),
      makeTask({ title: 'Finished', status: 'completed', completedAt: '2030-01-02T00:00:00.000Z' }),
    ]);
    render(<App />);
    expect(screen.queryByLabelText('Status')).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /All/ }));
    await user.selectOptions(screen.getByLabelText('Status'), 'completed');
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByRole('checkbox', { name: 'Finished' })).toBeChecked();

    await user.selectOptions(screen.getByLabelText('Status'), 'all');
    await user.selectOptions(screen.getByLabelText('Category'), 'Work');
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByRole('checkbox', { name: 'Open' })).toBeInTheDocument();
  });

  // Esc-to-close is built into the browser's <dialog>, which jsdom doesn't fully
  // implement, so here we test the two buttons. Esc was checked in a real browser.
  it('closes the form with Cancel or × without saving', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /New task/ }));
    await user.type(screen.getByLabelText(/Title/), 'Never saved');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /New task/ }));
    // The form remounts, so the old text is gone.
    expect(screen.getByLabelText(/Title/)).toHaveValue('');
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('Welcome to TaskFlow')).toBeInTheDocument();
  });

  it('warns the user when saving fails, but keeps working', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    render(<App />);
    await addTask(user, { title: 'In memory only' });
    expect(screen.getByRole('alert')).toHaveTextContent(/couldn’t be saved/);
    expect(screen.getByRole('checkbox', { name: 'In memory only' })).toBeInTheDocument();
    spy.mockRestore();
  });

  it('loads safely when saved data is corrupted', () => {
    localStorage.setItem('taskflow:v1', '{"version":1,"tasks":[{"id":1}, "junk"');
    render(<App />);
    expect(screen.getByText('Welcome to TaskFlow')).toBeInTheDocument();
  });
});
