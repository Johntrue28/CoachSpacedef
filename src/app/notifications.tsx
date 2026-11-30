import { useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/Screen';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Tag } from '@/components/ui/Tag';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { TopBar } from '@/components/ui/TopBar';
import { dayKey } from '@/domain/events';
import { formatDay, formatTime } from '@/domain/format';
import { useMarkAllRead, useNotifications } from '@/features/notifications/hooks';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { dateLocale, useLanguage } from '@/i18n';
import { useNow } from '@/hooks/useNow';
import { color, space } from '@/theme/tokens';

import { notificationPath, notificationWords } from '../../supabase/functions/_shared/notifications';

/** F-12: what concerns the person, newest first. Opening the list marks everything as read. */
export default function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const language = useLanguage();
  const locale = dateLocale[language];
  const now = useNow();
  const { choose } = useCurrentTeam();
  const query = useNotifications();
  const markAllRead = useMarkAllRead();
  const loaded = query.data !== undefined;
  const hasUnread = query.data?.some((item) => !item.notification.readAt) ?? false;

  // The "New" tags stay for this visit; the dot on Home's bell goes.
  const { mutate } = markAllRead;
  useEffect(() => {
    if (loaded && hasUnread) mutate();
  }, [loaded, hasUnread, mutate]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (query.isError) return <ErrorView onRetry={() => query.refetch()} />;
  if (!query.data) return <LoadingView />;

  const when = (iso: string) =>
    dayKey(new Date(iso)) === dayKey(now) ? formatTime(iso, locale) : `${formatDay(iso, locale)} · ${formatTime(iso, locale)}`;

  return (
    <Screen>
      <TopBar title={t('notifications.title')} onBack={back} />
      <View style={styles.header}>
        <Text variant="displayTitle" accessibilityRole="header">
          {t('notifications.title')}
        </Text>
      </View>
      {query.data.length === 0 ? (
        <Text color="muted" style={styles.empty}>
          {t('notifications.empty')}
        </Text>
      ) : (
        query.data.map(({ notification, facts }) => {
          const words = notificationWords(facts, language);
          const unread = !notification.readAt;
          return (
            <Touchable
              key={notification.id}
              role="button"
              accessibilityLabel={[unread ? t('notifications.new') : null, words.title, words.body, when(notification.createdAt)].filter(Boolean).join(', ')}
              onPress={() => {
                if (notification.teamId) choose(notification.teamId);
                router.push(notificationPath(notification.type, notification.eventId) as Href);
              }}
              style={styles.row}>
              <View style={styles.top}>
                <Text variant="label" color="muted" numberOfLines={1} style={styles.shrink}>
                  {words.title}
                </Text>
                {unread ? <Tag variant="accent" label={t('notifications.new')} /> : null}
              </View>
              <Text variant="bodyStrong">{words.body}</Text>
              <Text color="muted">{when(notification.createdAt)}</Text>
            </Touchable>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[16] },
  empty: { padding: space[20] },
  row: {
    gap: space[4],
    paddingHorizontal: space[20],
    paddingVertical: space[16],
    borderTopWidth: 1,
    borderTopColor: color.border.default,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[8] },
  shrink: { flexShrink: 1 },
});
