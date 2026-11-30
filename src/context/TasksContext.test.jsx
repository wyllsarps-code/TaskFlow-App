import { renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useTasksContext } from './TasksContext.js';

describe('useTasksContext', () => {
  it('throws a helpful error when used outside <TasksProvider>', () => {
    // React logs the thrown error to the console; silence it to keep test output clean.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useTasksContext())).toThrow(/inside <TasksProvider>/);
    spy.mockRestore();
  });
});
