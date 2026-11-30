import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { MenuRow } from '@/components/ui/MenuRow';
import { Screen } from '@/components/ui/Screen';
import { Divider } from '@/components/ui/Divider';
import { TopBar } from '@/components/ui/TopBar';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { space } from '@/theme/tokens';

/** F-02: every team the person is in, to switch between them; and the way to a new or another team. */
export default function SwitchTeamScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team, teams, choose } = useCurrentTeam();
  return (
    <Screen>
      <TopBar title={t('teams.title')} onBack={() => router.back()} />
      <View style={styles.list} role="radiogroup" accessibilityLabel={t('teams.title')}>
        {teams.map((candidate) => (
          <ChoiceRow
            key={candidate.id}
            label={candidate.name}
            detail={t(`sport.${candidate.sport}`)}
            selected={candidate.id === team.id}
            onPress={() => {
              choose(candidate.id);
              router.back();
            }}
          />
        ))}
      </View>
      <View style={styles.actions}>
        <MenuRow label={t('teams.create')} onPress={() => router.push('/team/new')} />
        <Divider />
        <MenuRow label={t('teams.join')} onPress={() => router.push('/join')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: space[20], paddingTop: space[16], gap: space[8] },
  actions: { paddingHorizontal: space[20], paddingTop: space[24] },
});
