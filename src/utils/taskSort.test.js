import { sortTasks } from './taskSort.js';

const NOW = new Date('2026-12-02T12:00:00.000Z');

const task = (id, overrides) => ({
  id,
  title: id,
  status: 'active',
  priority: 'medium',
  dueAt: '2026-12-05T10:00:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  completedAt: null,
  ...overrides,
});

const ids = (tasks) => tasks.map((t) => t.id);

describe('sortTasks', () => {
  const tasks = [
    task('later-low', { dueAt: '2026-12-06T10:00:00.000Z', priority: 'low' }),
    task('soon-high', {
      dueAt: '2026-12-03T10:00:00.000Z',
      priority: 'high',
      createdAt: '2026-11-20T00:00:00.000Z',
    }),
    task('mid-medium', {
      dueAt: '2026-12-04T10:00:00.000Z',
      createdAt: '2026-12-01T23:00:00.000Z',
    }),
  ];

  it('does not mutate the original array', () => {
    const original = [...tasks];
    sortTasks(tasks, 'dueAt', { now: NOW });
    expect(tasks).toEqual(original);
  });

  it('sorts by due date, soonest first', () => {
    expect(ids(sortTasks(tasks, 'dueAt', { now: NOW }))).toEqual([
      'soon-high',
      'mid-medium',
      'later-low',
    ]);
  });

  it('sorts by priority, high first', () => {
    expect(ids(sortTasks(tasks, 'priority', { now: NOW }))).toEqual([
      'soon-high',
      'mid-medium',
      'later-low',
    ]);
  });

  it('sorts by creation date, newest first', () => {
    expect(ids(sortTasks(tasks, 'createdAt', { now: NOW }))[0]).toBe('mid-medium');
    expect(ids(sortTasks(tasks, 'createdAt', { now: NOW })).at(-1)).toBe('soon-high');
  });

  it('breaks ties predictably (same priority → earlier due date first)', () => {
    const tied = [
      task('b', { priority: 'high', dueAt: '2026-12-09T10:00:00.000Z' }),
      task('a', { priority: 'high', dueAt: '2026-12-08T10:00:00.000Z' }),
    ];
    expect(ids(sortTasks(tied, 'priority', { now: NOW }))).toEqual(['a', 'b']);
  });

  it('pins overdue tasks to the top, whatever the sort', () => {
    const withOverdue = [
      ...tasks,
      task('late-low', { dueAt: '2026-12-01T10:00:00.000Z', priority: 'low' }),
    ];
    expect(ids(sortTasks(withOverdue, 'priority', { now: NOW }))[0]).toBe('late-low');
  });

  it('can turn pinning off', () => {
    const withOverdue = [
      ...tasks,
      task('late-low', { dueAt: '2026-12-01T10:00:00.000Z', priority: 'low' }),
    ];
    const result = sortTasks(withOverdue, 'priority', { now: NOW, pinOverdue: false });
    expect(ids(result)[0]).toBe('soon-high'); // high priority wins again
  });

  it('sorts completed tasks by most recently completed', () => {
    const done = [
      task('old', { status: 'completed', completedAt: '2026-11-01T00:00:00.000Z' }),
      task('new', { status: 'completed', completedAt: '2026-12-01T00:00:00.000Z' }),
    ];
    expect(ids(sortTasks(done, 'completedAt', { now: NOW }))).toEqual(['new', 'old']);
  });
});
