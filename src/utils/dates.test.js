import { parseISO } from 'date-fns';
import {
  buildDueAt,
  formatDue,
  isDueToday,
  isOverdue,
  isValidDueAt,
  isWithinNextDays,
  splitDueAt,
} from './dates.js';

// new Date(year, monthIndex, day, hour, minute) uses *local* time, so these
// tests pass in any time zone. Note: months start at 0, so 11 = December.
const NOW = new Date(2026, 11, 2, 12, 0); // Wed Dec 2 2026, 12:00 local
const at = (...parts) => new Date(...parts).toISOString();

describe('isValidDueAt', () => {
  it('accepts ISO strings and rejects everything else', () => {
    expect(isValidDueAt('2026-12-02T17:00:00.000Z')).toBe(true);
    expect(isValidDueAt('not a date')).toBe(false);
    expect(isValidDueAt('')).toBe(false);
    expect(isValidDueAt(null)).toBe(false);
    expect(isValidDueAt(1764694800000)).toBe(false);
  });
});

describe('buildDueAt', () => {
  it('combines date and time in local time', () => {
    const result = buildDueAt('2026-12-02', '17:30');
    expect(parseISO(result).getTime()).toBe(new Date(2026, 11, 2, 17, 30).getTime());
  });

  it('uses 23:59 when no time is given', () => {
    const result = buildDueAt('2026-12-02', '');
    expect(parseISO(result).getTime()).toBe(new Date(2026, 11, 2, 23, 59).getTime());
  });

  it('returns null for missing or impossible dates', () => {
    expect(buildDueAt('', '10:00')).toBeNull();
    expect(buildDueAt('2026-02-30', '10:00')).toBeNull();
    expect(buildDueAt('banana', '')).toBeNull();
  });
});

describe('splitDueAt', () => {
  it('round-trips with buildDueAt', () => {
    expect(splitDueAt(buildDueAt('2026-12-02', '08:05'))).toEqual({
      date: '2026-12-02',
      time: '08:05',
    });
  });

  it('returns empty fields for invalid input', () => {
    expect(splitDueAt('nope')).toEqual({ date: '', time: '' });
  });
});

describe('isOverdue', () => {
  const task = (dueAt, status = 'active') => ({ dueAt, status });

  it('is true for an active task whose due time has passed', () => {
    expect(isOverdue(task(at(2026, 11, 2, 11, 59)), NOW)).toBe(true);
  });

  it('is false for a task due later today', () => {
    expect(isOverdue(task(at(2026, 11, 2, 12, 1)), NOW)).toBe(false);
  });

  it('is false for completed tasks, even if late', () => {
    expect(isOverdue(task(at(2026, 11, 1, 9, 0), 'completed'), NOW)).toBe(false);
  });
});

describe('isDueToday', () => {
  it('matches any time on the same local day', () => {
    expect(isDueToday(at(2026, 11, 2, 0, 0), NOW)).toBe(true);
    expect(isDueToday(at(2026, 11, 2, 23, 59), NOW)).toBe(true);
    expect(isDueToday(at(2026, 11, 3, 0, 0), NOW)).toBe(false);
  });
});

describe('isWithinNextDays', () => {
  it('includes tomorrow through the end of day 7, but not today', () => {
    expect(isWithinNextDays(at(2026, 11, 2, 23, 0), 7, NOW)).toBe(false); // today
    expect(isWithinNextDays(at(2026, 11, 3, 9, 0), 7, NOW)).toBe(true); // tomorrow
    expect(isWithinNextDays(at(2026, 11, 9, 23, 59), 7, NOW)).toBe(true); // day 7
    expect(isWithinNextDays(at(2026, 11, 10, 0, 0), 7, NOW)).toBe(false); // day 8
  });
});

describe('formatDue', () => {
  it('uses Today and Tomorrow labels when it can', () => {
    expect(formatDue(at(2026, 11, 2, 17, 0), NOW)).toBe('Today, 5:00 PM');
    expect(formatDue(at(2026, 11, 3, 9, 30), NOW)).toBe('Tomorrow, 9:30 AM');
  });

  it('shows the weekday and date otherwise, and the year only when it differs', () => {
    expect(formatDue(at(2026, 11, 5, 8, 0), NOW)).toBe('Sat, Dec 5, 8:00 AM');
    expect(formatDue(at(2027, 0, 4, 8, 0), NOW)).toBe('Mon, Jan 4, 2027, 8:00 AM');
  });

  it('handles invalid dates', () => {
    expect(formatDue('nope', NOW)).toBe('No date');
  });
});
