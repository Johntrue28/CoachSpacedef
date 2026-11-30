import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { LoadingView, NoAccessView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { TopBar } from '@/components/ui/TopBar';
import { cleanPlayer } from '@/domain/sports';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useAddPlayer, useMe } from '@/features/team/hooks';
import { PlayerFields, type PlayerDraft } from '@/features/team/PlayerFields';
import { space } from '@/theme/tokens';

/** F-04: a coach puts a player on the roster before anyone has an account. */
export default function NewPlayerScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const me = useMe();
  const add = useAddPlayer();
  const [draft, setDraft] = useState<PlayerDraft>({ name: '', number: '', position: null });
  const [tried, setTried] = useState(false);

  if (!me.data) return <LoadingView />;
  if (me.data.role !== 'coach' && me.data.role !== 'assistantCoach') return <NoAccessView onBack={() => router.back()} />;

  const cleaned = cleanPlayer(draft);
  const save = () => {
    setTried(true);
    if (cleaned.valid) add.mutate(cleaned.value, { onSuccess: () => router.back() });
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {add.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
          <Button label={t('player.add')} onPress={save} disabled={add.isPending} />
        </View>
      }>
      <TopBar title={team.name} onBack={() => router.back()} />
      <View style={styles.body}>
        <Text variant="displayTitle" accessibilityRole="header">
          {t('player.newTitle')}
        </Text>
        <PlayerFields sport={team.sport} draft={draft} onChange={setDraft} errors={tried ? cleaned.errors : {}} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[32], gap: space[24] },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], paddingBottom: space[32], gap: space[8] },
});
