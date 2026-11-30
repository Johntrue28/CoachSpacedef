import { CheckIcon } from 'phosphor-react-native';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Divider } from '@/components/ui/Divider';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSaveLanguage, useSignOut } from '@/features/auth/hooks';
import { useMe } from '@/features/team/hooks';
import { languageNames, languages, setLanguage, useLanguage } from '@/i18n';
import { color, space, touchTarget } from '@/theme/tokens';
import { Touchable } from '@/components/ui/Touchable';

/** Settings: the interface language and the account. */
export default function MoreScreen() {
  const { t } = useTranslation();
  const me = useMe();
  const active = useLanguage();
  const { session } = useAuth();
  const saveLanguage = useSaveLanguage();
  const signOut = useSignOut();

  const choose = async (language: (typeof languages)[number]) => {
    await setLanguage(language);
    // Saved in the profile too, so notifications reach the person in this language. A failure here only
    // affects notifications, so the change on screen stands.
    saveLanguage.mutate(language);
  };

  if (me.isError) return <ErrorView onRetry={() => me.refetch()} />;
  if (!me.data) return <LoadingView />;

  return (
    <Screen>
      <ScreenHeader overline={me.data.name} title={t('more.title')} />
      <Divider tone="strong" height={2} />
      <Section label={t('more.language')}>
        {languages.map((language) => (
          <Touchable
            key={language}
            role="radio"
            aria-checked={language === active}
            onPress={() => choose(language)}
            style={styles.row}>
            <Text variant="title">{languageNames[language]}</Text>
            {language === active ? <CheckIcon size={24} weight="bold" color={color.text.default} /> : null}
          </Touchable>
        ))}
      </Section>
      <Section label={t('more.account')}>
        <Text style={styles.email}>{session?.email}</Text>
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
