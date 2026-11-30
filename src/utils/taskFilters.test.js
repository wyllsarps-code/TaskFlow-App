import { getCategories } from './taskFilters.js';

describe('getCategories', () => {
  it('returns unique, sorted, non-empty categories', () => {
    const tasks = [
      { category: 'Work' },
      { category: '' },
      { category: 'Home' },
      { category: 'Work' },
    ];
    expect(getCategories(tasks)).toEqual(['Home', 'Work']);
  });
});
