import { STORAGE_VERSION } from './constants.js';
import {
  cleanChanges,
  createTask,
  deserializeTasks,
  sanitizeTask,
  sanitizeTasks,
  serializeTasks,
} from './taskSchema.js';

const NOW = new Date('2026-12-02T12:00:00.000Z');
const DUE = '2026-12-03T17:00:00.000Z';

const validStored = {
  id: 'a1',
  title: 'Buy milk',
  description: '',
  dueAt: DUE,
  priority: 'low',
  category: 'Home',
  status: 'active',
  createdAt: '2026-12-01T10:00:00.000Z',
  completedAt: null,
};

describe('createTask', () => {
  it('builds a full task with defaults and trimmed text', () => {
    const task = createTask(
      { title: '  Submit assignment  ', dueAt: DUE, priority: 'high', category: ' Bootcamp ' },
      { id: 'fixed-id', now: NOW },
    );
    expect(task).toEqual({
      id: 'fixed-id',
      title: 'Submit assignment',
      description: '',
      dueAt: DUE,
      priority: 'high',
      category: 'Bootcamp',
      status: 'active',
      createdAt: NOW.toISOString(),
      completedAt: null,
    });
  });

  it('generates a unique id when none is given', () => {
    const a = createTask({ title: 'A', dueAt: DUE });
    const b = createTask({ title: 'B', dueAt: DUE });
    expect(a.id).not.toBe(b.id);
  });

  it('falls back to medium priority for unknown values', () => {
    expect(createTask({ title: 'A', dueAt: DUE, priority: 'urgent' }).priority).toBe('medium');
  });

  it('throws for empty titles and invalid dates', () => {
    expect(() => createTask({ title: '   ', dueAt: DUE })).toThrow(/title/);
    expect(() => createTask({ title: 'A', dueAt: 'tomorrow' })).toThrow(/date/);
  });
});

describe('cleanChanges', () => {
  it('keeps only editable fields', () => {
    expect(cleanChanges({ title: ' New ', id: 'hacked', status: 'completed' })).toEqual({
      title: 'New',
    });
  });

  it('rejects changes that would break the task', () => {
    expect(cleanChanges({ title: '' })).toBeNull();
    expect(cleanChanges({ dueAt: 'soon' })).toBeNull();
    expect(cleanChanges({ priority: 'urgent' })).toBeNull();
  });
});

describe('sanitizeTask', () => {
  it('keeps a valid task as it is', () => {
    expect(sanitizeTask(validStored, NOW)).toEqual(validStored);
  });

  it('drops tasks missing an id, title or valid date', () => {
    expect(sanitizeTask({ ...validStored, id: '' }, NOW)).toBeNull();
    expect(sanitizeTask({ ...validStored, title: '  ' }, NOW)).toBeNull();
    expect(sanitizeTask({ ...validStored, dueAt: 'yesterday' }, NOW)).toBeNull();
    expect(sanitizeTask('a string', NOW)).toBeNull();
    expect(sanitizeTask(null, NOW)).toBeNull();
  });

  it('repairs missing or unknown optional fields', () => {
    const repaired = sanitizeTask({ id: 'b2', title: 'Old task', dueAt: DUE, priority: 'x' }, NOW);
    expect(repaired).toEqual({
      id: 'b2',
      title: 'Old task',
      description: '',
      dueAt: DUE,
      priority: 'medium',
      category: '',
      status: 'active',
      createdAt: NOW.toISOString(),
      completedAt: null,
    });
  });

  it('clears completedAt on active tasks', () => {
    const task = sanitizeTask({ ...validStored, completedAt: DUE }, NOW);
    expect(task.completedAt).toBeNull();
  });
});

describe('sanitizeTasks', () => {
  it('returns [] for anything that is not an array', () => {
    expect(sanitizeTasks(null)).toEqual([]);
    expect(sanitizeTasks({ tasks: [] })).toEqual([]);
  });

  it('drops broken items and duplicate ids', () => {
    const result = sanitizeTasks([validStored, { nonsense: true }, { ...validStored }], NOW);
    expect(result).toHaveLength(1);
  });
});

describe('serialize / deserialize', () => {
  it('round-trips a list', () => {
    const stored = JSON.parse(JSON.stringify(serializeTasks([validStored])));
    expect(stored.version).toBe(STORAGE_VERSION);
    expect(deserializeTasks(stored)).toEqual([validStored]);
  });

  it('accepts a bare array and rejects unknown shapes', () => {
    expect(deserializeTasks([validStored])).toEqual([validStored]);
    expect(deserializeTasks({ version: 99, tasks: [validStored] })).toEqual([]);
    expect(deserializeTasks('hello')).toEqual([]);
  });
});
