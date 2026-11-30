import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

interface WeekdayPickerProps {
  label: string;
  /** Short names, Monday first, in the interface language. */
  names: string[];
  /** ISO weekdays, 1 = Monday. */
  value: number[];
  onChange: (value: number[]) => void;
}

/** Several weekdays at once: seven square toggles. */
export function WeekdayPicker({ label, names, value, onChange }: WeekdayPickerProps) {
  return (
    <View role="group" accessibilityLabel={label} style={styles.row}>
      {names.map((name, index) => {
        const day = index + 1;
        const on = value.includes(day);
        return (
          <Touchable
            key={day}
            role="checkbox"
            aria-checked={on}
            accessibilityLabel={name}
            onPress={() => onChange(on ? value.filter((other) => other !== day) : [...value, day].sort())}
            style={[styles.day, on ? styles.on : styles.off]}>
            <Text variant="label" color={on ? 'inverse' : 'default'}>
              {name.slice(0, 2)}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[4] },
  day: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.bg.inverse },
  off: { borderWidth: 1, borderColor: color.border.default },
});
