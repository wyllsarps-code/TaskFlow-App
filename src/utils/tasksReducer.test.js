import { tasksReducer } from './tasksReducer.js';

const DUE = '2026-12-03T17:00:00.000Z';
const NOW = '2026-12-02T12:00:00.000Z';

const makeTask = (overrides = {}) => ({
  id: 't1',
  title: 'Write tests',
  description: '',
  dueAt: DUE,
  priority: 'medium',
  category: '',
  status: 'active',
  createdAt: '2026-12-01T10:00:00.000Z',
  completedAt: null,
  ...overrides,
});

describe('tasksReducer', () => {
  it('adds a task without mutating the old array', () => {
    const before = [makeTask()];
    const frozen = Object.freeze([...before]);
    const after = tasksReducer(frozen, { type: 'add', task: makeTask({ id: 't2' }) });
    expect(after).toHaveLength(2);
    expect(after).not.toBe(frozen);
  });

  it('updates only the matching task, with cleaned changes', () => {
    const tasks = [makeTask(), makeTask({ id: 't2' })];
    const after = tasksReducer(tasks, {
      type: 'update',
      id: 't1',
      changes: { title: '  Renamed ', status: 'completed' },
    });
    expect(after[0].title).toBe('Renamed');
    expect(after[0].status).toBe('active'); // status can't be changed through update
    expect(after[1]).toBe(tasks[1]); // untouched tasks keep the same reference
  });

  it('ignores updates that would make a task invalid', () => {
    const tasks = [makeTask()];
    expect(tasksReducer(tasks, { type: 'update', id: 't1', changes: { title: '' } })).toBe(tasks);
  });

  it('removes a task by id', () => {
    const after = tasksReducer([makeTask(), makeTask({ id: 't2' })], { type: 'remove', id: 't1' });
    expect(after.map((task) => task.id)).toEqual(['t2']);
  });

  it('toggles between active and completed, setting completedAt', () => {
    const completed = tasksReducer([makeTask()], { type: 'toggle', id: 't1', now: NOW });
    expect(completed[0]).toMatchObject({ status: 'completed', completedAt: NOW });

    const reopened = tasksReducer(completed, { type: 'toggle', id: 't1', now: NOW });
    expect(reopened[0]).toMatchObject({ status: 'active', completedAt: null });
  });

  it('throws on unknown actions', () => {
    expect(() => tasksReducer([], { type: 'explode' })).toThrow(/Unknown task action/);
  });
});
