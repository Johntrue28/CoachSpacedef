import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { color, space } from '@/theme/tokens';

import { usePushPermission } from './usePushPermission';

const dismissedKey = 'coachspace.pushPromptDismissed';

/**
 * F-12: on the phone apps, once the person is in a team, Home asks for notifications with one sentence why.
 * "Not now" hides it on this device; the system question itself is asked only when they press "Turn on".
 */
export function PushPrompt() {
  const { t } = useTranslation();
  const { permission, ask } = usePushPermission();
  const [dismissed, setDismissed] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(dismissedKey)
      .then((value) => setDismissed(value === 'yes'))
      .catch(() => setDismissed(false));
  }, []);

  if (permission !== 'undetermined' || dismissed !== false) return null;

  const notNow = () => {
    setDismissed(true);
    AsyncStorage.setItem(dismissedKey, 'yes').catch(() => undefined);
  };

  return (
    <View style={styles.root}>
      <Text variant="title">{t('push.title')}</Text>
      <Text color="muted">{t('push.body')}</Text>
      <Button label={t('push.turnOn')} onPress={ask} />
      <Button variant="secondary" label={t('push.notNow')} onPress={notNow} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: space[8],
    paddingHorizontal: space[20],
    paddingVertical: space[20],
    borderBottomWidth: 1,
    borderBottomColor: color.border.default,
  },
});
