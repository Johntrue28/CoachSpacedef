import type { TeamEvent } from '@/data/types';

import { addDays, answersOpen, atLocal, checkEventForm, isoWeekday, monthGrid, nextEvent, parseTime, recentlyReminded, stillShown, type EventFormValues } from './events';

const now = new Date('2026-11-19T15:00:00Z');
const event = (id: string, startsAt: string, endsAt: string, status: TeamEvent['status'] = 'scheduled'): TeamEvent => ({
  id,
  teamId: 't',
  status,
  type: 'training',
  startsAt,
  endsAt,
  place: '',
});

describe('nextEvent', () => {
  it('is the earliest planned event that has not ended, even one already going on', () => {
    const events = [
      event('later', '2026-11-21T10:00:00Z', '2026-11-21T12:00:00Z'),
      event('now', '2026-11-19T14:30:00Z', '2026-11-19T16:00:00Z'),
      event('ended', '2026-11-18T10:00:00Z', '2026-11-18T12:00:00Z'),
      event('cancelled', '2026-11-19T17:00:00Z', '2026-11-19T18:00:00Z', 'cancelled'),
    ];
    expect(nextEvent(events, now)?.id).toBe('now');
  });

  it('is undefined when nothing is planned', () => {
    expect(nextEvent([], now)).toBeUndefined();
  });
});

describe('answersOpen and stillShown', () => {
  it('closes answers at the start and for cancelled events', () => {
    expect(answersOpen(event('a', '2026-11-19T15:01:00Z', '2026-11-19T16:00:00Z'), now)).toBe(true);
    expect(answersOpen(event('a', '2026-11-19T15:00:00Z', '2026-11-19T16:00:00Z'), now)).toBe(false);
    expect(answersOpen(event('a', '2026-11-20T10:00:00Z', '2026-11-20T11:00:00Z', 'cancelled'), now)).toBe(false);
  });

  it('keeps a cancelled event in the lists for a week after its start', () => {
    expect(stillShown(event('c', '2026-11-13T10:00:00Z', '2026-11-13T11:00:00Z', 'cancelled'), now)).toBe(true);
    expect(stillShown(event('c', '2026-11-11T10:00:00Z', '2026-11-11T11:00:00Z', 'cancelled'), now)).toBe(false);
  });
});

describe('times and days', () => {
  it('reads 24-hour times written in several ways', () => {
    expect(parseTime('18:00')).toBe(1080);
    expect(parseTime('9:30')).toBe(570);
    expect(parseTime('0930')).toBe(570);
    expect(parseTime('18.15')).toBe(1095);
    for (const text of ['24:00', '18:60', 'six', '', '1:5']) expect(parseTime(text)).toBeNull();
  });

  it('builds local date-times and moves across months', () => {
    expect(new Date(atLocal('2026-11-19', 1080)).getHours()).toBe(18);
    expect(addDays('2026-11-29', 3)).toBe('2026-12-02');
    expect(isoWeekday('2026-11-23')).toBe(1);
    expect(isoWeekday('2026-11-29')).toBe(7);
  });

  it('lays a month out in Monday-first weeks', () => {
    const weeks = monthGrid(2026, 10); // November 2026 starts on a Sunday
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01']);
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });
});

describe('checkEventForm', () => {
  const base: EventFormValues = {
    type: 'training',
    title: '',
    day: '2026-11-19',
    start: '18:00',
    end: '19:30',
    place: 'Sporthal Noord',
    repeat: false,
    weekdays: [],
    until: '2026-11-19',
  };

  it('accepts a plain training', () => {
    expect(checkEventForm(base)).toEqual({});
  });

  it('asks a match for its opponent and an end after the start', () => {
    expect(checkEventForm({ ...base, type: 'match', end: '17:00' })).toEqual({ title: 'titleRequired', end: 'endBeforeStart' });
  });

  it('checks a repeat: weekdays and an end date within a year', () => {
    expect(checkEventForm({ ...base, repeat: true })).toEqual({ weekdays: 'weekdaysRequired' });
    expect(checkEventForm({ ...base, repeat: true, weekdays: [1], until: '2026-11-01' })).toEqual({ until: 'untilBeforeDay' });
    expect(checkEventForm({ ...base, repeat: true, weekdays: [1], until: '2028-01-01' })).toEqual({ until: 'untilTooFar' });
  });
});

describe('recentlyReminded', () => {
  const now = new Date('2026-12-01T15:00:00Z');
  it('shows "Reminder sent" for an hour, then the button again', () => {
    expect(recentlyReminded('2026-12-01T14:05:00Z', now)).toBe(true);
    expect(recentlyReminded('2026-12-01T13:59:00Z', now)).toBe(false);
    expect(recentlyReminded(null, now)).toBe(false);
  });
});
