import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { openSystemSettings } from '@/lib/notifications';
import { space } from '@/theme/tokens';

import { usePushPermission } from './usePushPermission';

/** F-12: when the phone refuses notifications, the account section says so, with a way to the system settings. */
export function PushOffNotice() {
  const { t } = useTranslation();
  const { permission } = usePushPermission();
  if (permission !== 'denied') return null;
  return (
    <View style={styles.root}>
      <Text variant="title">{t('push.off')}</Text>
      <Text color="muted">{t('push.offBody')}</Text>
      <Button variant="secondary" label={t('push.openSettings')} onPress={openSystemSettings} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { gap: space[8], paddingVertical: space[16] } });
