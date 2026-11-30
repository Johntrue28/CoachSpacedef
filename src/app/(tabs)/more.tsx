import { useRouter } from 'expo-router';
import { CheckIcon } from 'phosphor-react-native';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Divider } from '@/components/ui/Divider';
import { MenuRow } from '@/components/ui/MenuRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSaveLanguage, useSignOut } from '@/features/auth/hooks';
import { PushOffNotice } from '@/features/notifications/PushOffNotice';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useMe } from '@/features/team/hooks';
import { languageNames, languages, setLanguage, useLanguage, type Language } from '@/i18n';
import { color, space, touchTarget } from '@/theme/tokens';

/** Settings: the team's settings for coaches, the interface language and the account. */
export default function MoreScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const me = useMe();
  const active = useLanguage();
  const { session } = useAuth();
  const saveLanguage = useSaveLanguage();
  const signOut = useSignOut();

  if (me.isError) return <ErrorView onRetry={() => me.refetch()} />;
  if (!me.data) return <LoadingView />;

  const isCoach = me.data.role === 'coach' || me.data.role === 'assistantCoach';
  const choose = async (language: Language) => {
    await setLanguage(language);
    // Saved in the profile too, so notifications reach the person in this language. A failure here only
    // affects notifications, so the change on screen stands.
    saveLanguage.mutate(language);
  };

  return (
    <Screen>
      <ScreenHeader
        overline={team.name}
        overlineHint={t('teams.switchHint')}
        onOverlinePress={() => router.push('/team/switch')}
        title={t('more.title')}
      />
      <Divider tone="strong" height={2} />
      {isCoach ? (
        <Section label={t('tabs.team')}>
          <MenuRow label={t('more.teamSettings')} onPress={() => router.push('/team/settings')} />
        </Section>
      ) : null}
      <Section label={t('more.language')}>
        {languages.map((language) => (
          <Touchable key={language} role="radio" aria-checked={language === active} onPress={() => choose(language)} style={styles.row}>
            <Text variant="title">{languageNames[language]}</Text>
            {language === active ? <CheckIcon size={24} weight="bold" color={color.text.default} /> : null}
          </Touchable>
        ))}
      </Section>
      <Section label={t('more.account')}>
        <Text style={styles.email}>{`${me.data.name} · ${session?.email ?? ''}`}</Text>
        <PushOffNotice />
        <Touchable role="button" onPress={() => signOut.mutate()} disabled={signOut.isPending} style={styles.row}>
          <Text variant="title">{t('more.signOut')}</Text>
        </Touchable>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  email: { paddingVertical: space[16] },
  row: { minHeight: Math.max(56, touchTarget), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
