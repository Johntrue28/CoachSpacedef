import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { space, touchTarget } from '@/theme/tokens';

import { useSignOut } from './hooks';

/** For the screens before the tabs (Start, Waiting): the way out when the wrong account is signed in. */
export function SignOutLink() {
  const { t } = useTranslation();
  const signOut = useSignOut();
  return (
    <Touchable role="button" onPress={() => signOut.mutate()} disabled={signOut.isPending} style={styles.link}>
      <Text variant="bodyStrong" color="muted">
        {t('more.signOut')}
      </Text>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start', paddingVertical: space[8] },
});
