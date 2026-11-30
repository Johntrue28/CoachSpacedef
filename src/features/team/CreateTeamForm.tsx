import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { FormScreen } from '@/components/ui/FormScreen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import type { Sport } from '@/data';
import { useCreateTeam } from '@/features/auth/hooks';
import { space } from '@/theme/tokens';

export const sports: Sport[] = ['basketball', 'football', 'tennis', 'other'];

interface CreateTeamFormProps {
  overline: string;
  onCreated: (teamId: string) => void;
  onBack?: () => void;
  /** Extra content under the form (Start offers joining with a link there). */
  after?: React.ReactNode;
}

/** F-02: name and sport; the creator becomes the team's coach. */
export function CreateTeamForm({ overline, onCreated, onBack, after }: CreateTeamFormProps) {
  const { t } = useTranslation();
  const create = useCreateTeam();
  const [name, setName] = useState('');
  const [sport, setSport] = useState<Sport>('basketball');
  const [tried, setTried] = useState(false);

  const clean = name.trim().replace(/\s+/g, ' ');
  const submit = () => {
    setTried(true);
    if (clean.length > 0) create.mutate({ name: clean, sport }, { onSuccess: onCreated });
  };

  return (
    <FormScreen
      tone="light"
      overline={overline}
      title={t('start.title')}
      body={t('start.body')}
      onBack={onBack}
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
        error={tried && clean.length === 0 ? t('start.nameRequired') : undefined}
      />
      <View style={styles.group} role="radiogroup" accessibilityLabel={t('start.sport')}>
        <Text variant="label" color="muted">
          {t('start.sport')}
        </Text>
        {sports.map((option) => (
          <ChoiceRow key={option} label={t(`sport.${option}`)} selected={sport === option} onPress={() => setSport(option)} />
        ))}
      </View>
      {after}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[8] },
});
