import { act, renderHook } from '@testing-library/react';
import { STORAGE_KEY } from '../utils/constants.js';
import { useTasks } from './useTasks.js';

const DUE = '2026-12-03T17:00:00.000Z';

function setup() {
  return renderHook(() => useTasks());
}

describe('useTasks', () => {
  it('starts empty', () => {
    const { result } = setup();
    expect(result.current.tasks).toEqual([]);
  });

  it('adds a task and saves it', () => {
    const { result } = setup();
    act(() => {
      result.current.addTask({ title: 'Plan week', dueAt: DUE, priority: 'high' });
    });
    expect(result.current.tasks).toHaveLength(1);
    expect(result.current.tasks[0]).toMatchObject({ title: 'Plan week', status: 'active' });

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(saved.tasks[0].title).toBe('Plan week');
  });

  it('updates, toggles and deletes', () => {
    const { result } = setup();
    let id;
    act(() => {
      id = result.current.addTask({ title: 'Draft', dueAt: DUE }).id;
    });

    act(() => result.current.updateTask(id, { title: 'Final' }));
    expect(result.current.tasks[0].title).toBe('Final');

    act(() => result.current.toggleTask(id));
    expect(result.current.tasks[0].status).toBe('completed');
    expect(result.current.tasks[0].completedAt).not.toBeNull();

    act(() => result.current.deleteTask(id));
    expect(result.current.tasks).toEqual([]);
  });

  it('survives a reload', () => {
    const first = setup();
    act(() => {
      first.result.current.addTask({ title: 'Persist me', dueAt: DUE });
    });
    first.unmount();

    const second = setup();
    expect(second.result.current.tasks[0].title).toBe('Persist me');
  });

  it('loads safely from corrupted storage', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, tasks: [{ id: 'x', title: '', dueAt: DUE }, 42] }),
    );
    const { result } = setup();
    expect(result.current.tasks).toEqual([]);
  });

  it('keeps action functions stable between renders', () => {
    const { result, rerender } = setup();
    const { addTask, toggleTask } = result.current;
    rerender();
    expect(result.current.addTask).toBe(addTask);
    expect(result.current.toggleTask).toBe(toggleTask);
  });

  it('throws on invalid input so the caller can show an error', () => {
    const { result } = setup();
    expect(() => result.current.addTask({ title: '', dueAt: DUE })).toThrow();
    expect(result.current.tasks).toEqual([]);
  });
});
