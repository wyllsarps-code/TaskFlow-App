import { getDueWarning, hasErrors, validateTask } from './taskValidation.js';

const valid = {
  title: 'Read chapter 4',
  description: '',
  date: '2026-12-02',
  time: '10:00',
  priority: 'medium',
  category: '',
};

describe('validateTask', () => {
  it('returns no errors for valid values', () => {
    expect(validateTask(valid)).toEqual({});
    expect(hasErrors(validateTask(valid))).toBe(false);
  });

  it('requires a title that is not just spaces', () => {
    expect(validateTask({ ...valid, title: '   ' }).title).toMatch(/title/);
  });

  it('limits the title length', () => {
    expect(validateTask({ ...valid, title: 'a'.repeat(101) }).title).toMatch(/100/);
  });

  it('requires a real date', () => {
    expect(validateTask({ ...valid, date: '' }).date).toMatch(/Pick/);
    expect(validateTask({ ...valid, date: '2026-02-30' }).date).toMatch(/doesn’t exist/);
  });

  it('rejects unknown priorities', () => {
    expect(validateTask({ ...valid, priority: 'urgent' }).priority).toBeDefined();
  });
});

describe('getDueWarning', () => {
  const now = new Date(2026, 11, 2, 12, 0);

  it('warns about past dates', () => {
    expect(getDueWarning({ date: '2026-12-01', time: '' }, now)).toMatch(/past/);
  });

  it('says nothing for future dates', () => {
    expect(getDueWarning({ date: '2026-12-03', time: '' }, now)).toBe('');
  });
});
