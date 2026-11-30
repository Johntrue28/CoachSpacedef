import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import type { Sport } from '@/data';
import { positions } from '@/domain/sports';
import { space } from '@/theme/tokens';

export interface PlayerDraft {
  name: string;
  number: string;
  position: string | null;
}

interface PlayerFieldsProps {
  sport: Sport;
  draft: PlayerDraft;
  onChange: (draft: PlayerDraft) => void;
  errors: { name?: 'required' | 'tooLong'; number?: 'invalid' };
}

/** Name, shirt number and position of a player. Positions come from the team's sport, or free text. */
export function PlayerFields({ sport, draft, onChange, errors }: PlayerFieldsProps) {
  const { t } = useTranslation();
  const options = positions[sport];
  return (
    <View style={styles.root}>
      <TextField
        label={t('player.name')}
        value={draft.name}
        onChangeText={(name) => onChange({ ...draft, name })}
        autoCapitalize="words"
        maxLength={80}
        error={errors.name === 'required' ? t('player.nameRequired') : errors.name === 'tooLong' ? t('player.nameTooLong') : undefined}
      />
      <TextField
        label={t('player.number')}
        value={draft.number}
        onChangeText={(number) => onChange({ ...draft, number: number.replace(/[^0-9]/g, '').slice(0, 3) })}
        keyboardType="number-pad"
        maxLength={3}
        error={errors.number ? t('player.numberInvalid') : undefined}
      />
      {options.length > 0 ? (
        <View style={styles.group} role="radiogroup" accessibilityLabel={t('player.position')}>
          <Text variant="label" color="muted">
            {t('player.position')}
          </Text>
          {options.map((key) => (
            <ChoiceRow key={key} label={t(`position.${key}`)} selected={draft.position === key} onPress={() => onChange({ ...draft, position: key })} />
          ))}
          <ChoiceRow
            label={t('player.noPosition')}
            selected={draft.position === null || !options.includes(draft.position)}
            onPress={() => onChange({ ...draft, position: null })}
          />
        </View>
      ) : (
        <TextField
          label={t('player.position')}
          value={draft.position ?? ''}
          onChangeText={(position) => onChange({ ...draft, position })}
          maxLength={40}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[24] },
  group: { gap: space[8] },
});
