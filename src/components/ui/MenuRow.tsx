import { CaretRightIcon } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

/** A row that opens another screen: a label, an optional value or tag on the right, and a caret. */
export function MenuRow({ label, value, onPress }: { label: string; value?: ReactNode; onPress: () => void }) {
  return (
    <Touchable role="button" accessibilityLabel={typeof value === 'string' ? `${label}, ${value}` : label} onPress={onPress} style={styles.row}>
      <Text variant="title" style={styles.label}>
        {label}
      </Text>
      <View style={styles.right}>
        {typeof value === 'string' ? <Text color="muted">{value}</Text> : value}
        <CaretRightIcon size={16} weight="bold" color={color.text.muted} />
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[12] },
  label: { flexShrink: 1 },
  right: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
});
