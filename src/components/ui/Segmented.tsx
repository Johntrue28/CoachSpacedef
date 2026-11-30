import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

interface SegmentedProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A short single choice shown side by side (event type, home or away, list or month). */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <View role="radiogroup" accessibilityLabel={label} style={styles.row}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Touchable
            key={option.value}
            role="radio"
            aria-checked={selected}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected ? styles.selected : styles.idle]}>
            <Text variant="label" color={selected ? 'inverse' : 'default'} numberOfLines={1}>
              {option.label}
            </Text>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[8] },
  segment: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space[8] },
  selected: { backgroundColor: color.bg.inverse },
  idle: { borderWidth: 1, borderColor: color.border.default },
});
