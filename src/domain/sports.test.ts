import { cleanPlayer, isPositionKey, positions } from './sports';

describe('positions', () => {
  it('offers sport-specific positions and none for tennis', () => {
    expect(positions.basketball).toEqual(['guard', 'forward', 'centre']);
    expect(positions.tennis).toEqual([]);
    expect(isPositionKey('centre')).toBe(true);
    expect(isPositionKey('Point guard')).toBe(false);
  });
});

describe('cleanPlayer', () => {
  it('trims and collapses the name and reads the number', () => {
    expect(cleanPlayer({ name: '  Lars   de Boer ', number: ' 7 ', position: 'guard' })).toEqual({
      value: { name: 'Lars de Boer', number: 7, position: 'guard' },
      errors: {},
      valid: true,
    });
  });

  it('treats an empty number and position as none', () => {
    expect(cleanPlayer({ name: 'Cas', number: '', position: '  ' }).value).toEqual({ name: 'Cas', number: null, position: null });
  });

  it('refuses an empty name and a number that is not a whole number from 0 to 999', () => {
    expect(cleanPlayer({ name: ' ', number: '7', position: null }).errors).toEqual({ name: 'required' });
    for (const number of ['-1', '1000', '7.5', 'seven']) {
      expect(cleanPlayer({ name: 'Cas', number, position: null }).errors).toEqual({ number: 'invalid' });
    }
  });
});
