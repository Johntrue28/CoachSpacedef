import type { Translations } from './en';

// Dutch. Written by the implementer; needs a review by a native speaker before the beta (O-012).
export const nl: Translations = {
  tabs: { home: 'Start', calendar: 'Agenda', team: 'Team', chat: 'Chat', more: 'Meer' },
  role: { coach: 'Coach', assistantCoach: 'Assistent-coach', player: 'Speler' },
  common: {
    back: 'Terug',
    loading: 'Laden',
    errorTitle: 'Er ging iets mis',
    errorBody: 'We konden dit niet laden. Probeer het opnieuw.',
    retry: 'Opnieuw proberen',
    actionFailed: 'Er ging iets mis. Probeer het opnieuw.',
    you: 'jij',
  },
  eventType: { training: 'Training', match: 'Wedstrijd', tournament: 'Toernooi' },
  answer: { in: 'Komt', out: 'Komt niet', none: 'Geen antwoord' },
  home: {
    title: 'Vandaag',
    next: 'Volgende',
    thisWeek: 'Binnenkort',
    remind_one: 'Herinner {{count}} speler',
    remind_other: 'Herinner {{count}} spelers',
    reminded: 'Herinnering verstuurd',
    allAnswered: 'Iedereen heeft geantwoord',
    emptyTitle: 'Nog geen activiteiten',
    emptyBody: 'Voeg de eerste training of wedstrijd toe. Het team krijgt die en antwoordt met één beweging.',
    nothingElse: 'Verder niets gepland.',
  },
  countdown: {
    now: 'Nu',
    minutes: 'Over {{m}} min',
    hours: 'Over {{h}} u {{m}} min',
    days_one: 'Over {{count}} dag',
    days_other: 'Over {{count}} dagen',
    past: 'Begonnen',
  },
  event: {
    answered: '{{answered}} van {{total}} geantwoord',
    home: 'Thuis',
    away: 'Uit',
  },
  calendar: { title: 'Agenda', empty: 'Geen activiteiten gepland.' },
  team: {
    title: 'Team',
    summary: '{{players}} spelers · {{coaches}} coaches',
    coaches: 'Coaches · {{count}}',
    players: 'Spelers · {{count}}',
    guardian: 'ouder: {{name}}',
  },
  chat: {
    title: 'Chat',
    announcement: 'Mededeling',
    placeholder: 'Bericht aan het team',
    send: 'Bericht versturen',
    empty: 'Nog geen berichten.',
  },
  more: {
    title: 'Meer',
    you: 'Jij',
    language: 'Taal',
  },
};
