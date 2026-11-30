import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository, type AppNotification } from '@/data';
import { useAuth } from '@/features/auth/AuthProvider';
import { queryKeys } from '@/features/queryKeys';

import type { NotificationFacts } from '../../../supabase/functions/_shared/notifications';

export interface NotificationItem {
  notification: AppNotification;
  facts: NotificationFacts;
}

/** How many notifications the person has not seen, for the dot on Home's bell. Checked every minute. */
export function useUnreadCount() {
  const { session } = useAuth();
  const userId = session?.userId ?? '';
  return useQuery({
    queryKey: queryKeys.unread(userId),
    queryFn: () => repository.notifications.unreadCount(),
    refetchInterval: 60_000,
    enabled: userId !== '',
  });
}

/** The person's notifications with what their texts need (F-12). */
export function useNotifications() {
  const { session, teams } = useAuth();
  const userId = session?.userId ?? '';
  return useQuery({
    queryKey: queryKeys.notifications(userId),
    queryFn: async (): Promise<NotificationItem[]> => {
      const notifications = await repository.notifications.list();
      // A reminder to a guardian names the children; one look-up per team that has reminders.
      const reminderTeams = [...new Set(notifications.filter((n) => n.type === 'reminder' && n.teamId).map((n) => n.teamId as string))];
      const children = new Map(
        await Promise.all(reminderTeams.map(async (teamId) => [teamId, await repository.notifications.childrenIn(teamId)] as const)),
      );
      return notifications.map((notification) => ({
        notification,
        facts: {
          type: notification.type,
          data: notification.data,
          teamName: notification.teamName ?? undefined,
          showTeam: teams.length > 1,
          event: notification.event ?? undefined,
          childNames: notification.teamId ? children.get(notification.teamId) : undefined,
          authorName: typeof notification.data.author_name === 'string' ? notification.data.author_name : undefined,
        },
      }));
    },
    enabled: userId !== '',
  });
}

/** Opening the list marks everything as read. */
export function useMarkAllRead() {
  const client = useQueryClient();
  const { session } = useAuth();
  const userId = session?.userId ?? '';
  return useMutation({
    mutationFn: () => repository.notifications.markAllRead(),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.unread(userId) }),
  });
}
