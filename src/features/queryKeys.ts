/** Every query key in one place, so mutations invalidate exactly what they change. */
export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  myTeams: (userId: string) => ['myTeams', userId] as const,
  team: ['team'] as const,
  me: ['me'] as const,
  members: ['members'] as const,
  schedule: ['schedule'] as const,
  event: (id: string) => ['event', id] as const,
  reminder: (eventId: string) => ['reminder', eventId] as const,
  messages: ['messages'] as const,
};
