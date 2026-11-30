import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { FormScreen } from '@/components/ui/FormScreen';
import { LoadingView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import type { JoinKind } from '@/data';
import { useAuth } from '@/features/auth/AuthProvider';
import { forgetPendingInvite, rememberPendingInvite, useInvitePreview, useRequestToJoin } from '@/features/join/hooks';
import { space } from '@/theme/tokens';

/**
 * F-03: what an invitation link opens. Before signing in it shows only the team's name and leads to sign-in;
 * once in, the person says who they are and asks to join. A coach invitation joins at once.
 */
export default function JoinScreen() {
  const { token = '' } = useLocalSearchParams<{ token: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const { stage, teams } = useAuth();
  const preview = useInvitePreview(token);
  const join = useRequestToJoin();
  const [kind, setKind] = useState<JoinKind>('guardian');
  const [childName, setChildName] = useState('');
  const [tried, setTried] = useState(false);
  const signedIn = stage !== 'signedOut' && stage !== 'needsName' && stage !== 'loading';

  // The person is here now: the remembered link has done its job.
  useEffect(() => {
    if (signedIn) forgetPendingInvite();
  }, [signedIn]);

  // A request with no team yet: the person waits for the coach on the waiting screen.
  const requested = join.isSuccess && join.data === 'requested' && teams.length === 0;
  useEffect(() => {
    if (requested && stage === 'waiting') router.replace('/waiting');
  }, [requested, stage, router]);

  const leave = () => router.replace(teams.length > 0 ? '/' : stage === 'waiting' ? '/waiting' : '/start');

  if (preview.isPending) return <LoadingView />;
  if (!preview.data) {
    return (
      <FormScreen tone="light" overline="CoachSpace" title={t('join.pasteTitle')} body={t('join.invalid')} footer={<Button variant="secondary" label={t('common.back')} onPress={leave} />}>
        {null}
      </FormScreen>
    );
  }

  const invite = preview.data;
  const heading = { overline: t('join.invitedTo'), title: invite.teamName, body: t(`sport.${invite.sport}`) };

  if (!signedIn) {
    const goSignIn = async () => {
      await rememberPendingInvite(token);
      router.replace(stage === 'needsName' ? '/name' : '/sign-in');
    };
    return (
      <FormScreen tone="dark" {...heading} footer={<Button label={t('join.signInToJoin')} onPress={goSignIn} />}>
        {null}
      </FormScreen>
    );
  }

  if (join.isSuccess) {
    if (join.data === 'joined' || teams.length > 0) {
      return (
        <FormScreen tone="light" {...heading} footer={<Button label={t('join.backToApp')} onPress={() => router.replace('/')} />}>
          {join.data === 'requested' ? <Text>{t('join.sent')}</Text> : null}
        </FormScreen>
      );
    }
    // No team yet: on to the waiting screen (see the effect above).
    return <LoadingView />;
  }

  const alreadyIn = join.error instanceof Error && /already in this team/i.test(join.error.message);
  const failure = alreadyIn ? t('join.alreadyIn') : join.isError ? t('common.actionFailed') : undefined;

  if (invite.kind === 'coach') {
    return (
      <FormScreen
        tone="light"
        {...heading}
        onBack={teams.length > 0 ? leave : undefined}
        footer={<Button label={t('join.joinAsCoach')} disabled={join.isPending} onPress={() => join.mutate({ token, kind: null, playerName: null })} />}>
        <Text>{t('join.coachInvite')}</Text>
        {failure ? <Text variant="bodyStrong">{failure}</Text> : null}
      </FormScreen>
    );
  }

  const name = childName.trim().replace(/\s+/g, ' ');
  const ask = () => {
    setTried(true);
    if (kind === 'guardian' && name === '') return;
    join.mutate({ token, kind, playerName: kind === 'guardian' ? name : null });
  };

  return (
    <FormScreen
      tone="light"
      {...heading}
      onBack={teams.length > 0 ? leave : undefined}
      footer={
        <>
          {failure ? (
            <Text variant="bodyStrong" accessibilityLiveRegion="polite">
              {failure}
            </Text>
          ) : null}
          <Button label={t('join.ask')} onPress={ask} disabled={join.isPending} />
        </>
      }>
      <View style={styles.group} role="radiogroup" accessibilityLabel={t('join.whoAreYou')}>
        <Text variant="displayHeading">{t('join.whoAreYou')}</Text>
        <ChoiceRow label={t('join.player')} detail={t('join.playerDetail')} selected={kind === 'player'} onPress={() => setKind('player')} />
        <ChoiceRow label={t('join.guardian')} detail={t('join.guardianDetail')} selected={kind === 'guardian'} onPress={() => setKind('guardian')} />
      </View>
      {kind === 'guardian' ? (
        <TextField
          label={t('join.childName')}
          value={childName}
          onChangeText={setChildName}
          autoCapitalize="words"
          maxLength={80}
          error={tried && name === '' ? t('join.childRequired') : undefined}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[8] },
});
