/** Every query key in one place, so mutations invalidate exactly what they change. */
export const queryKeys = {
  team: ['team'] as const,
  me: ['me'] as const,
  members: ['members'] as const,
  schedule: ['schedule'] as const,
  event: (id: string) => ['event', id] as const,
  reminder: (eventId: string) => ['reminder', eventId] as const,
  messages: ['messages'] as const,
};
