import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { ViewTabs } from './ViewTabs.jsx';

const COUNTS = { today: 2, upcoming: 1, all: 5, completed: 3 };

function Harness() {
  const [view, setView] = useState('today');
  return <ViewTabs view={view} counts={COUNTS} onChange={setView} />;
}

const selectedTab = () => screen.getByRole('tab', { selected: true });

describe('ViewTabs', () => {
  it('shows each view with its count, and only the selected tab is tabbable', () => {
    render(<Harness />);
    expect(screen.getAllByRole('tab')).toHaveLength(4);
    expect(screen.getByRole('tab', { name: /Completed/ })).toHaveAttribute('tabindex', '-1');
    expect(selectedTab()).toHaveTextContent('Today2');
    expect(selectedTab()).toHaveAttribute('tabindex', '0');
  });

  it('wraps around with the arrow keys and supports Home/End', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.tab(); // focus lands on the selected tab

    await user.keyboard('{ArrowLeft}'); // from first → last
    expect(selectedTab()).toHaveTextContent(/Completed/);
    await user.keyboard('{ArrowRight}'); // from last → first
    expect(selectedTab()).toHaveTextContent(/Today/);
    await user.keyboard('{End}');
    expect(selectedTab()).toHaveTextContent(/Completed/);
    await user.keyboard('{Home}');
    expect(selectedTab()).toHaveTextContent(/Today/);
    expect(selectedTab()).toHaveFocus();
  });

  it('ignores other keys', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.tab();
    await user.keyboard('a');
    expect(selectedTab()).toHaveTextContent(/Today/);
  });

  it('switches on click', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('tab', { name: /Upcoming/ }));
    expect(selectedTab()).toHaveTextContent(/Upcoming/);
  });
});
