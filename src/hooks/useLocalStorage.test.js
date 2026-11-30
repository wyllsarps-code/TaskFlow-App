import { act, renderHook } from '@testing-library/react';
import { vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage.js';

describe('useLocalStorage', () => {
  it('uses the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage('test', 'hello'));
    expect(result.current[0]).toBe('hello');
  });

  it('reads a stored value', () => {
    localStorage.setItem('test', JSON.stringify({ count: 3 }));
    const { result } = renderHook(() => useLocalStorage('test', { count: 0 }));
    expect(result.current[0]).toEqual({ count: 3 });
  });

  it('saves updates, including updater functions', () => {
    const { result } = renderHook(() => useLocalStorage('count', 0));
    act(() => {
      result.current[1]((n) => n + 1);
      result.current[1]((n) => n + 1); // builds on the previous update, not a stale value
    });
    expect(result.current[0]).toBe(2);
    expect(JSON.parse(localStorage.getItem('count'))).toBe(2);
  });

  it('falls back to the initial value on corrupted JSON and keeps a backup', () => {
    localStorage.setItem('test', '{not json');
    const { result } = renderHook(() => useLocalStorage('test', []));
    expect(result.current[0]).toEqual([]);
    expect(localStorage.getItem('test:corrupted')).toBe('{not json');
  });

  it('runs serialize and deserialize', () => {
    const options = {
      serialize: (value) => ({ wrapped: value }),
      deserialize: (stored) => stored.wrapped,
    };
    const first = renderHook(() => useLocalStorage('wrap', 'a', options));
    act(() => first.result.current[1]('b'));
    expect(JSON.parse(localStorage.getItem('wrap'))).toEqual({ wrapped: 'b' });

    const second = renderHook(() => useLocalStorage('wrap', 'a', options));
    expect(second.result.current[0]).toBe('b');
  });

  it('reports an error when saving fails, without crashing', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result } = renderHook(() => useLocalStorage('test', 0));
    act(() => result.current[1](1));
    expect(result.current[0]).toBe(1); // the app keeps working in memory
    expect(result.current[2]).toBeInstanceOf(Error);
    spy.mockRestore();
  });

  it('uses the initial value when storage is blocked entirely', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    const { result } = renderHook(() => useLocalStorage('test', 'fallback'));
    expect(result.current[0]).toBe('fallback');
    spy.mockRestore();
  });
});
