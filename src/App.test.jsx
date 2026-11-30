import { render, screen } from '@testing-library/react';
import App from './App.jsx';

// A smoke test: if this passes, Vitest, jsdom and React Testing Library are wired up.
describe('App', () => {
  it('renders the app title', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'TaskFlow' })).toBeInTheDocument();
  });
});
