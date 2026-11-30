import { useRouter } from 'expo-router';
import { BellIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Touchable } from '@/components/ui/Touchable';
import { color, touchTarget } from '@/theme/tokens';

import { useUnreadCount } from './hooks';

/** Home's bell: opens the notification list; an orange dot while something is unread (UX §2). */
export function Bell() {
  const { t } = useTranslation();
  const router = useRouter();
  const unread = useUnreadCount().data ?? 0;
  return (
    <Touchable
      role="button"
      accessibilityLabel={unread > 0 ? t('notifications.bellUnread', { count: unread }) : t('notifications.bell')}
      onPress={() => router.push('/notifications')}
      style={styles.bell}>
      <BellIcon size={26} weight={unread > 0 ? 'fill' : 'regular'} color={color.text.default} />
      {unread > 0 ? <View style={styles.dot} /> : null}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  bell: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  dot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: color.bg.accent,
    borderWidth: 2,
    borderColor: color.bg.default,
  },
});
