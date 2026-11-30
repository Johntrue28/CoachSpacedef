import type { TeamEvent } from '@/data/types';

/** The earliest planned event that has not ended: the one Home is about. */
export function nextEvent(events: TeamEvent[], now: Date): TeamEvent | undefined {
  return events
    .filter((event) => event.status === 'scheduled' && new Date(event.endsAt).getTime() > now.getTime())
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))[0];
}

/** Answers are open from creation until the event starts, for planned events (A-006). */
export function answersOpen(event: TeamEvent, now: Date): boolean {
  return event.status === 'scheduled' && new Date(event.startsAt).getTime() > now.getTime();
}

/** A cancelled event stays visible for a week after its start, then leaves the lists (UX §3, Calendar). */
export function stillShown(event: TeamEvent, now: Date): boolean {
  if (event.status === 'scheduled') return true;
  return new Date(event.startsAt).getTime() > now.getTime() - 7 * 24 * 3_600_000;
}

/** "HH:MM" in 24 hours → minutes after midnight, or null when it is not a time. */
export function parseTime(text: string): number | null {
  const match = text.trim().match(/^(\d{1,2})[:.]?(\d{2})$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function formatClock(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** A local calendar day as "YYYY-MM-DD". */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** A local day ("YYYY-MM-DD") at a clock time (minutes) → ISO date-time. */
export function atLocal(day: string, minutes: number): string {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date, Math.floor(minutes / 60), minutes % 60).toISOString();
}

export function addDays(day: string, days: number): string {
  const [year, month, date] = day.split('-').map(Number);
  return dayKey(new Date(year, month - 1, date + days));
}

/** ISO weekday of a local day: 1 = Monday … 7 = Sunday. */
export function isoWeekday(day: string): number {
  const [year, month, date] = day.split('-').map(Number);
  const weekday = new Date(year, month - 1, date).getDay();
  return weekday === 0 ? 7 : weekday;
}

/**
 * The weeks of a month for a grid that starts on Monday: each week has 7 cells, a day key or null for the
 * days outside the month. `month` is 0–11.
 */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const cells: (string | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_unused, index) => dayKey(new Date(year, month, index + 1))),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
  return weeks;
}

export interface EventFormValues {
  type: TeamEvent['type'];
  title: string;
  day: string;
  start: string;
  end: string;
  place: string;
  repeat: boolean;
  weekdays: number[];
  until: string;
}

export type EventFormError = 'titleRequired' | 'startInvalid' | 'endInvalid' | 'endBeforeStart' | 'weekdaysRequired' | 'untilBeforeDay' | 'untilTooFar';

/** Checks the event form (F-05) and returns what is wrong, field by field. */
export function checkEventForm(values: EventFormValues): Partial<Record<'title' | 'start' | 'end' | 'weekdays' | 'until', EventFormError>> {
  const errors: Partial<Record<'title' | 'start' | 'end' | 'weekdays' | 'until', EventFormError>> = {};
  if (values.type !== 'training' && values.title.trim() === '') errors.title = 'titleRequired';
  const start = parseTime(values.start);
  const end = parseTime(values.end);
  if (start === null) errors.start = 'startInvalid';
  if (end === null) errors.end = 'endInvalid';
  else if (start !== null && end <= start) errors.end = 'endBeforeStart';
  if (values.repeat) {
    if (values.weekdays.length === 0) errors.weekdays = 'weekdaysRequired';
    if (values.until < values.day) errors.until = 'untilBeforeDay';
    else if (values.until > addDays(values.day, 366)) errors.until = 'untilTooFar';
  }
  return errors;
}

/** "Reminder sent · 14:05" replaces the button for an hour, the time the database refuses another one (F-07). */
export function recentlyReminded(lastReminder: string | null | undefined, now: Date): boolean {
  return !!lastReminder && now.getTime() - new Date(lastReminder).getTime() < 3_600_000;
}
