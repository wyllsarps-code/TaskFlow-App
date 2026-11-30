import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

// An integration test: drives the real app the way a user would.
describe('App', () => {
  it('renders the app title and an empty state', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'TaskFlow' })).toBeInTheDocument();
    expect(screen.getByText('No tasks yet')).toBeInTheDocument();
  });

  it('adds, completes, edits and deletes a task', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Add
    await user.click(screen.getByRole('button', { name: /New task/ }));
    const dialog = screen.getByRole('dialog', { name: 'New task' });
    await user.type(within(dialog).getByLabelText(/Title/), 'Buy groceries');
    await user.type(within(dialog).getByLabelText(/Due date/), '2030-05-01');
    await user.click(within(dialog).getByRole('button', { name: 'Add task' }));

    const checkbox = screen.getByRole('checkbox', { name: 'Buy groceries' });
    expect(screen.getByRole('status')).toHaveTextContent('"Buy groceries" added.');

    // Complete
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('"Buy groceries" completed.');

    // Edit
    await user.click(screen.getByRole('button', { name: 'Edit Buy groceries' }));
    const editDialog = screen.getByRole('dialog', { name: 'Edit task' });
    const title = within(editDialog).getByLabelText(/Title/);
    await user.clear(title);
    await user.type(title, 'Buy vegetables');
    await user.click(within(editDialog).getByRole('button', { name: 'Save changes' }));
    expect(screen.getByRole('checkbox', { name: 'Buy vegetables' })).toBeInTheDocument();

    // Delete needs a second click to confirm
    await user.click(screen.getByRole('button', { name: 'Delete Buy vegetables' }));
    await user.click(screen.getByRole('button', { name: 'Confirm delete Buy vegetables' }));
    expect(screen.getByText('No tasks yet')).toBeInTheDocument();
  });

  it('keeps tasks after a reload', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(screen.getByRole('button', { name: /New task/ }));
    await user.type(screen.getByLabelText(/Title/), 'Remember me');
    await user.type(screen.getByLabelText(/Due date/), '2030-05-01');
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    unmount();

    render(<App />);
    expect(screen.getByRole('checkbox', { name: 'Remember me' })).toBeInTheDocument();
  });
});
