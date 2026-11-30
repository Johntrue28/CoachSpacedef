import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { FormScreen } from '@/components/ui/FormScreen';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignOutLink } from '@/features/auth/SignOutLink';
import { useCancelRequest, useCheckAgain } from '@/features/join/hooks';
import { space } from '@/theme/tokens';

/** F-03: a person whose only way in is a request still with a coach. */
export default function WaitingScreen() {
  const { t } = useTranslation();
  const { profile, requests } = useAuth();
  const cancel = useCancelRequest();
  const checkAgain = useCheckAgain();
  const first = requests[0];

  return (
    <FormScreen
      tone="light"
      overline={profile?.name ?? 'CoachSpace'}
      title={t('waiting.title')}
      body={first ? t('waiting.body', { team: first.teamName }) : undefined}
      footer={<Button label={t('common.checkAgain')} onPress={() => checkAgain()} />}>
      {requests.map((request) => (
        <View key={request.id} style={styles.request}>
          <Text variant="title">{request.teamName}</Text>
          <Text color="muted">{request.kind === 'guardian' ? t('waiting.asGuardian', { name: request.playerName }) : t('waiting.asPlayer')}</Text>
          <Button variant="secondary" label={t('waiting.cancel')} disabled={cancel.isPending} onPress={() => cancel.mutate(request.id)} />
        </View>
      ))}
      {cancel.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
      <SignOutLink />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  request: { gap: space[8] },
});
