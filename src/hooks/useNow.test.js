import { act, renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useNow } from './useNow.js';

describe('useNow', () => {
  afterEach(() => vi.useRealTimers());

  it('updates on an interval and stops when unmounted', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 2, 12, 0));
    const { result, unmount } = renderHook(() => useNow(60_000));
    expect(result.current.getMinutes()).toBe(0);

    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current.getMinutes()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0); // the cleanup cleared the interval
  });
});
