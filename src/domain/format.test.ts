import { countdownTo, formatDayNumber, formatTime } from './format';

const now = new Date('2026-11-19T15:00:00Z');
const at = (minutesFromNow: number) => new Date(now.getTime() + minutesFromNow * 60_000).toISOString();

describe('countdownTo', () => {
  it('says the event started once its time has passed', () => {
    expect(countdownTo(at(-1), now)).toEqual({ kind: 'past' });
  });

  it('says now at the start minute', () => {
    expect(countdownTo(at(0), now)).toEqual({ kind: 'now' });
  });

  it('uses minutes under an hour', () => {
    expect(countdownTo(at(45), now)).toEqual({ kind: 'minutes', m: 45 });
  });

  it('uses hours and minutes under a day', () => {
    expect(countdownTo(at(3 * 60 + 12), now)).toEqual({ kind: 'hours', h: 3, m: 12 });
    expect(countdownTo(at(24 * 60 - 1), now)).toEqual({ kind: 'hours', h: 23, m: 59 });
  });

  it('uses whole days from a day on', () => {
    expect(countdownTo(at(24 * 60), now)).toEqual({ kind: 'days', count: 1 });
    expect(countdownTo(at(50 * 60), now)).toEqual({ kind: 'days', count: 2 });
  });
});

describe('formatTime', () => {
  it('uses 24-hour times in every language', () => {
    const iso = '2026-11-19T17:00:00Z';
    for (const locale of ['en-GB', 'es-ES', 'nl-NL']) {
      expect(formatTime(iso, locale)).toMatch(/^\d{2}:\d{2}$/);
    }
  });
});

describe('formatDayNumber', () => {
  it('has no leading zero', () => {
    expect(formatDayNumber(new Date(2026, 10, 5, 12).toISOString())).toBe('5');
  });
});
