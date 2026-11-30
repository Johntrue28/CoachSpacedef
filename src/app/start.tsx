import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { FormScreen } from '@/components/ui/FormScreen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import type { Sport } from '@/data';
import { useAuth } from '@/features/auth/AuthProvider';
import { useCreateTeam } from '@/features/auth/hooks';
import { space } from '@/theme/tokens';

const sports: Sport[] = ['basketball', 'football', 'tennis', 'other'];

/**
 * F-02: a person who is in no team creates one and becomes its coach.
 * Joining with an invitation link is added here in phase 2.
 */
export default function StartScreen() {
  const { t } = useTranslation();
  const { profile } = useAuth();
  const create = useCreateTeam();
  const [name, setName] = useState('');
  const [sport, setSport] = useState<Sport>('basketball');
  const [tried, setTried] = useState(false);

  const clean = name.trim().replace(/\s+/g, ' ');
  const submit = () => {
    setTried(true);
    if (clean.length > 0) create.mutate({ name: clean, sport });
  };

  const error = tried && clean.length === 0 ? t('start.nameRequired') : undefined;

  return (
    <FormScreen
      tone="light"
      overline={profile?.name ?? 'CoachSpace'}
      title={t('start.title')}
      body={t('start.body')}
      footer={
        <>
          {create.isError ? (
            <Text variant="bodyStrong" accessibilityLiveRegion="polite">
              {t('common.actionFailed')}
            </Text>
          ) : null}
          <Button label={t('start.create')} onPress={submit} disabled={create.isPending} />
        </>
      }>
      <TextField
        label={t('start.teamName')}
        value={name}
        onChangeText={setName}
        maxLength={60}
        autoCapitalize="words"
        error={error}
      />
      <View style={styles.group} role="radiogroup" accessibilityLabel={t('start.sport')}>
        <Text variant="label" color="muted">
          {t('start.sport')}
        </Text>
        {sports.map((option) => (
          <ChoiceRow key={option} label={t(`sport.${option}`)} selected={sport === option} onPress={() => setSport(option)} />
        ))}
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[8] },
});
