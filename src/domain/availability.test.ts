import type { Answer, Member } from '@/data/types';

import { availabilityOf, initials, playersOf, summarize } from './availability';

const coach: Member = { id: 'c', name: 'Marta Vega', role: 'coach', guardians: [] };
const ana: Member = { id: 'a', name: 'Ana Ruiz', role: 'player', guardians: [] };
const bo: Member = { id: 'b', name: 'Bo de Wit', role: 'player', guardians: [] };
const cas: Member = { id: 'k', name: 'Cas', role: 'player', guardians: [] };
const members = [coach, ana, bo, cas];

const answers: Answer[] = [
  { eventId: 'e', memberId: 'a', status: 'in' },
  { eventId: 'e', memberId: 'b', status: 'out' },
  // A coach's answer must not count: only players are asked.
  { eventId: 'e', memberId: 'c', status: 'in' },
];

describe('availability', () => {
  it('counts only players', () => {
    expect(playersOf(members)).toEqual([ana, bo, cas]);
  });

  it('reads each player’s answer, or none', () => {
    expect(availabilityOf(ana, answers)).toBe('in');
    expect(availabilityOf(bo, answers)).toBe('out');
    expect(availabilityOf(cas, answers)).toBe('none');
  });

  it('summarises in, out and no reply over the players', () => {
    expect(summarize(members, answers)).toEqual({ in: 1, out: 1, none: 1, total: 3, answered: 2 });
  });

  it('handles a team with no players', () => {
    expect(summarize([coach], [])).toEqual({ in: 0, out: 0, none: 0, total: 0, answered: 0 });
  });
});

describe('initials', () => {
  it('uses the first and last word', () => {
    expect(initials('Lars de Boer')).toBe('LB');
    expect(initials('Thijs Maximiliaan van den Heuvel')).toBe('TH');
  });

  it('copes with one word, extra spaces and accents', () => {
    expect(initials('Cas')).toBe('C');
    expect(initials('  hugo   martín ')).toBe('HM');
    expect(initials('Ángel Ñúñez')).toBe('ÁÑ');
  });
});
