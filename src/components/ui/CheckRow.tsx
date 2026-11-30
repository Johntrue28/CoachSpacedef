import { CheckIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

/** A yes/no option: a square box with a check, and its label. */
export function CheckRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <Touchable role="checkbox" aria-checked={checked} onPress={() => onChange(!checked)} style={styles.row}>
      <View style={[styles.box, checked && styles.boxChecked]}>
        {checked ? <CheckIcon size={18} weight="bold" color={color.text.inverse} /> : null}
      </View>
      <Text variant="title" style={styles.label}>
        {label}
      </Text>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space[12] },
  box: { width: 28, height: 28, borderWidth: 2, borderColor: color.border.strong, alignItems: 'center', justifyContent: 'center' },
  boxChecked: { backgroundColor: color.bg.inverse },
  label: { flexShrink: 1 },
});
