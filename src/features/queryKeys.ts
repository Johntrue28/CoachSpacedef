/** Every query key in one place, so mutations invalidate exactly what they change. */
export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  myTeams: (userId: string) => ['myTeams', userId] as const,
  myRequests: (userId: string) => ['myRequests', userId] as const,
  me: (teamId: string) => ['me', teamId] as const,
  members: (teamId: string) => ['members', teamId] as const,
  joinRequests: (teamId: string) => ['joinRequests', teamId] as const,
  inviteLink: (teamId: string) => ['inviteLink', teamId] as const,
  invitePreview: (token: string) => ['invitePreview', token] as const,
  schedule: (teamId: string) => ['schedule', teamId] as const,
  event: (id: string) => ['event', id] as const,
  /** Prefix of every event, to invalidate them all. */
  eventAll: ['event'] as const,
  calendar: (teamId: string, from: string, to: string) => ['calendar', teamId, from, to] as const,
  /** Prefix of every calendar range of a team, to invalidate them all. */
  calendarAll: (teamId: string) => ['calendar', teamId] as const,
  reminder: (eventId: string) => ['reminder', eventId] as const,
  messages: (teamId: string) => ['messages', teamId] as const,
  notifications: (userId: string) => ['notifications', userId] as const,
  unread: (userId: string) => ['unread', userId] as const,
};
