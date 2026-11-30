import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignOutLink } from '@/features/auth/SignOutLink';
import { CreateTeamForm } from '@/features/team/CreateTeamForm';
import { space, touchTarget } from '@/theme/tokens';

/** A person in no team: create one (and coach it), or join one with an invitation link. */
export default function StartScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { profile } = useAuth();
  return (
    <CreateTeamForm
      overline={profile?.name ?? 'CoachSpace'}
      // The new team appears through the person's team list; the app opens on it by itself.
      onCreated={() => undefined}
      after={
        <>
          <Touchable role="button" onPress={() => router.push('/join')} style={styles.link}>
            <Text variant="bodyStrong">{t('start.haveLink')}</Text>
          </Touchable>
          <SignOutLink />
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start', paddingVertical: space[8] },
});
