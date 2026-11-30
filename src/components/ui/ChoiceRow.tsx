import { CheckIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

interface ChoiceRowProps {
  label: string;
  detail?: string;
  selected: boolean;
  onPress: () => void;
}

/** One option of a single choice: bordered row, thicker border and a check when chosen. */
export function ChoiceRow({ label, detail, selected, onPress }: ChoiceRowProps) {
  return (
    <Touchable
      role="radio"
      aria-checked={selected}
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={onPress}
      style={[styles.base, selected ? styles.selected : styles.idle]}>
      <View style={styles.copy}>
        <Text variant="title">{label}</Text>
        {detail ? <Text color="muted">{detail}</Text> : null}
      </View>
      {selected ? <CheckIcon size={24} weight="bold" color={color.text.default} /> : null}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[12],
    paddingHorizontal: space[16],
    paddingVertical: space[12],
  },
  idle: { borderWidth: 1, borderColor: color.border.default },
  selected: { borderWidth: 2, borderColor: color.border.strong, paddingHorizontal: space[16] - 1 },
  copy: { flex: 1, gap: space[4] },
});
