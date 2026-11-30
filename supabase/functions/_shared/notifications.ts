// CoachSpace — the words of every notification, in English, Spanish and Dutch.
// One source for both places that write them: the app's notification list and the send-push server function
// (Deno). Plain TypeScript with no imports, so both can use it as it is. Texts use {{name}} placeholders and
// "_one" / "_other" forms for counts, like the app's translation files.

export type NotificationLanguage = 'en' | 'es' | 'nl';

export type NotificationType =
  | 'event_created'
  | 'event_changed'
  | 'event_cancelled'
  | 'reminder'
  | 'join_request'
  | 'join_approved'
  | 'join_rejected'
  | 'announcement'
  | 'squad_published'
  | 'poll_created';

const en = {
  training: 'Training',
  title_event_created: 'New event',
  title_event_changed: 'Event changed',
  title_event_cancelled: 'Event cancelled',
  title_reminder: 'Reminder',
  title_join_request: 'Request to join',
  title_join_approved: 'Request accepted',
  title_join_rejected: 'Request not accepted',
  title_announcement: 'Announcement',
  title_squad_published: 'Squad',
  title_poll_created: 'Poll',
  created_training: 'New training · {{when}}',
  created_match: 'New match: {{title}} · {{when}}',
  created_tournament: 'New tournament: {{title}} · {{when}}',
  createdSeries_one: '1 new training · {{when}}',
  createdSeries_other: '{{count}} new trainings from {{when}}',
  changedTime: 'Changed: {{what}} on {{day}} now starts at {{time}}',
  changedPlace: 'Changed: {{what}} on {{day}} is now at {{place}}',
  changedBoth: 'Changed: {{what}} is now {{when}} at {{place}}',
  changedFollowing_one: 'Changed: 1 training from {{when}}',
  changedFollowing_other: 'Changed: {{count}} trainings from {{when}}',
  cancelled: 'Cancelled: {{what}} · {{when}}',
  reminder: 'Are you coming? {{what}} · {{when}}',
  reminderFor: 'Is {{name}} coming? {{what}} · {{when}}',
  joinRequestPlayer: '{{name}} asks to join',
  joinRequestGuardian: "{{player}}'s parent asks to join",
  joinRequestUnknown: 'Someone asks to join',
  joinApproved: 'You are in {{team}} now',
  joinRejected: 'Your request to join {{team}} was not accepted',
  announcement: '{{name}} posted: {{title}}',
  announcementNoName: 'New announcement: {{title}}',
  squadPublished: 'The squad for {{what}} is out · {{when}}',
  pollCreated: 'New poll in {{team}}',
  eventGone: 'This event was deleted.',
};

type Texts = typeof en;

const es: Texts = {
  training: 'Entrenamiento',
  title_event_created: 'Nuevo evento',
  title_event_changed: 'Evento cambiado',
  title_event_cancelled: 'Evento cancelado',
  title_reminder: 'Recordatorio',
  title_join_request: 'Solicitud para unirse',
  title_join_approved: 'Solicitud aceptada',
  title_join_rejected: 'Solicitud no aceptada',
  title_announcement: 'Anuncio',
  title_squad_published: 'Convocatoria',
  title_poll_created: 'Encuesta',
  created_training: 'Nuevo entrenamiento · {{when}}',
  created_match: 'Nuevo partido: {{title}} · {{when}}',
  created_tournament: 'Nuevo torneo: {{title}} · {{when}}',
  createdSeries_one: '1 entrenamiento nuevo · {{when}}',
  createdSeries_other: '{{count}} entrenamientos nuevos desde el {{when}}',
  changedTime: 'Cambio: {{what}} del {{day}} ahora empieza a las {{time}}',
  changedPlace: 'Cambio: {{what}} del {{day}} ahora es en {{place}}',
  changedBoth: 'Cambio: {{what}} ahora es el {{when}} en {{place}}',
  changedFollowing_one: 'Cambio: 1 entrenamiento desde el {{when}}',
  changedFollowing_other: 'Cambio: {{count}} entrenamientos desde el {{when}}',
  cancelled: 'Cancelado: {{what}} · {{when}}',
  reminder: '¿Vienes? {{what}} · {{when}}',
  reminderFor: '¿Viene {{name}}? {{what}} · {{when}}',
  joinRequestPlayer: '{{name}} pide unirse',
  joinRequestGuardian: 'El padre o la madre de {{player}} pide unirse',
  joinRequestUnknown: 'Alguien pide unirse',
  joinApproved: 'Ya estás en {{team}}',
  joinRejected: 'Tu solicitud para unirte a {{team}} no fue aceptada',
  announcement: '{{name}} ha publicado: {{title}}',
  announcementNoName: 'Nuevo anuncio: {{title}}',
  squadPublished: 'Ya está la convocatoria para {{what}} · {{when}}',
  pollCreated: 'Nueva encuesta en {{team}}',
  eventGone: 'Este evento se ha borrado.',
};

const nl: Texts = {
  training: 'Training',
  title_event_created: 'Nieuw evenement',
  title_event_changed: 'Evenement gewijzigd',
  title_event_cancelled: 'Evenement afgelast',
  title_reminder: 'Herinnering',
  title_join_request: 'Aanvraag',
  title_join_approved: 'Aanvraag geaccepteerd',
  title_join_rejected: 'Aanvraag niet geaccepteerd',
  title_announcement: 'Mededeling',
  title_squad_published: 'Selectie',
  title_poll_created: 'Poll',
  created_training: 'Nieuwe training · {{when}}',
  created_match: 'Nieuwe wedstrijd: {{title}} · {{when}}',
  created_tournament: 'Nieuw toernooi: {{title}} · {{when}}',
  createdSeries_one: '1 nieuwe training · {{when}}',
  createdSeries_other: '{{count}} nieuwe trainingen vanaf {{when}}',
  changedTime: 'Gewijzigd: {{what}} op {{day}} begint nu om {{time}}',
  changedPlace: 'Gewijzigd: {{what}} op {{day}} is nu in {{place}}',
  changedBoth: 'Gewijzigd: {{what}} is nu {{when}} in {{place}}',
  changedFollowing_one: 'Gewijzigd: 1 training vanaf {{when}}',
  changedFollowing_other: 'Gewijzigd: {{count}} trainingen vanaf {{when}}',
  cancelled: 'Afgelast: {{what}} · {{when}}',
  reminder: 'Kom je? {{what}} · {{when}}',
  reminderFor: 'Komt {{name}}? {{what}} · {{when}}',
  joinRequestPlayer: '{{name}} vraagt om lid te worden',
  joinRequestGuardian: 'Ouder van {{player}} vraagt om lid te worden',
  joinRequestUnknown: 'Iemand vraagt om lid te worden',
  joinApproved: 'Je bent nu lid van {{team}}',
  joinRejected: 'Je aanvraag voor {{team}} is niet geaccepteerd',
  announcement: '{{name}} plaatste: {{title}}',
  announcementNoName: 'Nieuwe mededeling: {{title}}',
  squadPublished: 'De selectie voor {{what}} staat klaar · {{when}}',
  pollCreated: 'Nieuwe poll in {{team}}',
  eventGone: 'Dit evenement is verwijderd.',
};

export const notificationTexts: Record<NotificationLanguage, Texts> = { en, es, nl };

const dateLocales: Record<NotificationLanguage, string> = { en: 'en-GB', es: 'es-ES', nl: 'nl-NL' };

/** What a notification is about, gathered by whoever writes it (the app or the server). */
export interface NotificationFacts {
  type: NotificationType;
  /** The row's `data`, as stored. */
  data: Record<string, unknown>;
  teamName?: string;
  /** True when the reader is in more than one team: the title names the team. */
  showTeam?: boolean;
  event?: { type: 'training' | 'match' | 'tournament'; title: string | null; startsAt: string; place: string };
  /** For a reminder to a guardian: the children who have not answered. */
  childNames?: string[];
  /** For an announcement: who posted it. */
  authorName?: string;
}

export interface NotificationWords {
  title: string;
  body: string;
}

function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => String(values[name] ?? ''));
}

function counted(texts: Texts, language: NotificationLanguage, base: 'createdSeries' | 'changedFollowing', count: number) {
  const form = new Intl.PluralRules(dateLocales[language]).select(count) === 'one' ? 'one' : 'other';
  return texts[`${base}_${form}` as keyof Texts];
}

const text = (value: unknown) => (typeof value === 'string' ? value : '');

/** The title and the one line of a notification, in a language. `timeZone` is the team's (server) or the device's (app). */
export function notificationWords(facts: NotificationFacts, language: NotificationLanguage, timeZone?: string): NotificationWords {
  const texts = notificationTexts[language] ?? notificationTexts.en;
  const locale = dateLocales[language] ?? dateLocales.en;
  const format = (iso: string, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(new Date(iso)).replace(/,/g, '');
  const event = facts.event;
  const values: Record<string, string | number> = { team: facts.teamName ?? '' };
  if (event) {
    values.what = event.type === 'training' ? texts.training : (event.title ?? texts.training);
    values.title = event.title ?? '';
    values.day = format(event.startsAt, { weekday: 'short', day: 'numeric', month: 'short' });
    values.time = format(event.startsAt, { hour: '2-digit', minute: '2-digit', hour12: false });
    values.when = `${values.day} ${values.time}`;
    values.place = event.place;
  }
  const data = facts.data;
  const count = typeof data.count === 'number' ? data.count : 1;

  let body: string;
  if (facts.type.startsWith('event_') || facts.type === 'reminder' || facts.type === 'squad_published') {
    if (!event) body = texts.eventGone;
    else if (facts.type === 'event_created') {
      body = data.series_id ? counted(texts, language, 'createdSeries', count) : texts[`created_${event.type}`];
    } else if (facts.type === 'event_changed') {
      if (data.following) body = counted(texts, language, 'changedFollowing', count);
      else if (data.time_changed && data.place_changed) body = texts.changedBoth;
      else if (data.place_changed) body = texts.changedPlace;
      else body = texts.changedTime;
    } else if (facts.type === 'event_cancelled') body = texts.cancelled;
    else if (facts.type === 'reminder') {
      const children = facts.childNames ?? [];
      if (children.length > 0) values.name = children.map((name) => name.split(' ')[0]).join(', ');
      body = children.length > 0 ? texts.reminderFor : texts.reminder;
    } else body = texts.squadPublished;
  } else if (facts.type === 'join_request') {
    values.name = text(data.requester_name);
    values.player = text(data.player_name);
    body = !values.name ? texts.joinRequestUnknown : data.kind === 'guardian' && values.player ? texts.joinRequestGuardian : texts.joinRequestPlayer;
  } else if (facts.type === 'join_approved') body = texts.joinApproved;
  else if (facts.type === 'join_rejected') body = texts.joinRejected;
  else if (facts.type === 'announcement') {
    values.name = facts.authorName ?? '';
    values.title = text(data.title);
    body = values.name ? texts.announcement : texts.announcementNoName;
  } else body = texts.pollCreated;

  const title = texts[`title_${facts.type}` as keyof Texts];
  return {
    title: facts.showTeam && facts.teamName ? `${facts.teamName} · ${title}` : title,
    body: fill(body, { ...values, count }),
  };
}

/** The app address a notification opens. */
export function notificationPath(type: NotificationType, eventId: string | null): string {
  if (eventId && (type.startsWith('event_') || type === 'reminder' || type === 'squad_published')) return `/event/${eventId}`;
  if (type === 'join_request') return '/team/requests';
  if (type === 'join_approved') return '/';
  return '/notifications';
}
