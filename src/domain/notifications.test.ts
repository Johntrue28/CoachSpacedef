import {
  notificationPath,
  notificationTexts,
  notificationWords,
  type NotificationFacts,
} from '../../supabase/functions/_shared/notifications';

const training: NotificationFacts['event'] = { type: 'training', title: null, startsAt: '2026-11-19T17:00:00Z', place: 'Sporthal Noord' };
const match: NotificationFacts['event'] = { type: 'match', title: 'Harbour U16', startsAt: '2026-12-02T09:30:00Z', place: 'Harbour Arena' };
const zone = 'Europe/Amsterdam';

describe('notification words', () => {
  it('has the same texts in every language', () => {
    const keys = Object.keys(notificationTexts.en).sort();
    expect(Object.keys(notificationTexts.es).sort()).toEqual(keys);
    expect(Object.keys(notificationTexts.nl).sort()).toEqual(keys);
  });

  it('announces a new training in the reader’s language and the team’s time zone', () => {
    const facts: NotificationFacts = { type: 'event_created', data: {}, event: training };
    expect(notificationWords(facts, 'en', zone)).toEqual({ title: 'New event', body: 'New training · Thu 19 Nov 18:00' });
    expect(notificationWords(facts, 'es', zone).body).toBe('Nuevo entrenamiento · jue 19 nov 18:00');
    expect(notificationWords(facts, 'nl', zone).body).toBe('Nieuwe training · do 19 nov 18:00');
  });

  it('counts the trainings of a new series', () => {
    const facts: NotificationFacts = { type: 'event_created', data: { series_id: 's-1', count: 12 }, event: training };
    expect(notificationWords(facts, 'en', zone).body).toBe('12 new trainings from Thu 19 Nov 18:00');
    expect(notificationWords({ ...facts, data: { series_id: 's-1', count: 1 } }, 'es', zone).body).toBe('1 entrenamiento nuevo · jue 19 nov 18:00');
  });

  it('says what changed', () => {
    const time: NotificationFacts = { type: 'event_changed', data: { time_changed: true, place_changed: false }, event: match };
    expect(notificationWords(time, 'en', zone).body).toBe('Changed: Harbour U16 on Wed 2 Dec now starts at 10:30');
    const place: NotificationFacts = { ...time, data: { time_changed: false, place_changed: true } };
    expect(notificationWords(place, 'nl', zone).body).toBe('Gewijzigd: Harbour U16 op wo 2 dec is nu in Harbour Arena');
  });

  it('asks a guardian about their child by first name', () => {
    const facts: NotificationFacts = { type: 'reminder', data: {}, event: training, childNames: ['Daan Bakker'] };
    expect(notificationWords(facts, 'en', zone).body).toBe('Is Daan coming? Training · Thu 19 Nov 18:00');
    expect(notificationWords({ ...facts, childNames: [] }, 'es', zone).body).toBe('¿Vienes? Entrenamiento · jue 19 nov 18:00');
  });

  it('names who asks to join', () => {
    const facts: NotificationFacts = { type: 'join_request', data: { requester_name: 'Iris Kok', kind: 'guardian', player_name: 'Bo Kok' } };
    expect(notificationWords(facts, 'en').body).toBe("Bo Kok's parent asks to join");
    expect(notificationWords({ ...facts, data: { requester_name: 'Iris Kok', kind: 'player', player_name: 'Iris Kok' } }, 'es').body).toBe('Iris Kok pide unirse');
  });

  it('names the team in the title only for people in several teams', () => {
    const facts: NotificationFacts = { type: 'event_cancelled', data: {}, event: training, teamName: 'U16 Boys' };
    expect(notificationWords(facts, 'en', zone).title).toBe('Event cancelled');
    expect(notificationWords({ ...facts, showTeam: true }, 'en', zone).title).toBe('U16 Boys · Event cancelled');
  });

  it('opens the screen the notification is about', () => {
    expect(notificationPath('reminder', 'e-1')).toBe('/event/e-1');
    expect(notificationPath('join_request', null)).toBe('/team/requests');
    expect(notificationPath('poll_created', null)).toBe('/notifications');
  });
});
