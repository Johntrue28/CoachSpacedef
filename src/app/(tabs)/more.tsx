import { CheckIcon } from 'phosphor-react-native';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Divider } from '@/components/ui/Divider';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { useMe } from '@/features/team/hooks';
import { languageNames, languages, setLanguage, useLanguage } from '@/i18n';
import { color, touchTarget } from '@/theme/tokens';
import { Touchable } from '@/components/ui/Touchable';

/** Settings. For now: the interface language. */
export default function MoreScreen() {
  const { t } = useTranslation();
  const me = useMe();
  const active = useLanguage();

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
            accessibilityRole="radio"
            accessibilityState={{ selected: language === active }}
            onPress={() => setLanguage(language)}
            style={styles.row}>
            <Text variant="title">{languageNames[language]}</Text>
            {language === active ? <CheckIcon size={24} weight="bold" color={color.text.default} /> : null}
          </Touchable>
        ))}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: Math.max(56, touchTarget), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
