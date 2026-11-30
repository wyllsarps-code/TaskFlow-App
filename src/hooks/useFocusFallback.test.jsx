import { render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { useFocusFallback } from './useFocusFallback.js';

function Harness({ items }) {
  const headingRef = useRef(null);
  useFocusFallback(headingRef, items);
  return (
    <>
      <h2 ref={headingRef} tabIndex={-1}>
        Heading
      </h2>
      {items.map((item) => (
        <button key={item}>{item}</button>
      ))}
    </>
  );
}

describe('useFocusFallback', () => {
  it('does not steal focus on first render', () => {
    render(<Harness items={['a']} />);
    expect(document.body).toHaveFocus();
  });

  it('moves focus to the target when the focused element disappears', () => {
    const { rerender } = render(<Harness items={['a', 'b']} />);
    screen.getByRole('button', { name: 'b' }).focus();
    rerender(<Harness items={['a']} />);
    expect(screen.getByRole('heading')).toHaveFocus();
  });

  it('leaves focus alone when it is still somewhere sensible', () => {
    const { rerender } = render(<Harness items={['a', 'b']} />);
    screen.getByRole('button', { name: 'a' }).focus();
    rerender(<Harness items={['a']} />);
    expect(screen.getByRole('button', { name: 'a' })).toHaveFocus();
  });
});
