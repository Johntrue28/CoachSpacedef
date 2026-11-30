import { CaretRightIcon } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { color, space } from '@/theme/tokens';

import { Avatar } from './Avatar';
import { Text } from './Text';
import { Touchable } from './Touchable';

interface PersonRowProps {
  name: string;
  detail?: string;
  /** Shown on the right (an answer). */
  right?: ReactNode;
  /** When set, the whole row opens the person. */
  onPress?: () => void;
}

/** One person: avatar, name, a detail line and an optional element on the right. */
export function PersonRow({ name, detail, right, onPress }: PersonRowProps) {
  const content = (
    <>
      <Avatar name={name} />
      <View style={styles.info}>
        <Text variant="title" numberOfLines={2}>
          {name}
        </Text>
        {detail ? (
          <Text color="muted" numberOfLines={2}>
            {detail}
          </Text>
        ) : null}
      </View>
      {right}
      {onPress ? <CaretRightIcon size={16} weight="bold" color={color.text.muted} /> : null}
    </>
  );
  if (!onPress) return <View style={styles.base}>{content}</View>;
  return (
    <Touchable role="button" accessibilityLabel={detail ? `${name}, ${detail}` : name} onPress={onPress} style={styles.base}>
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', gap: space[12], paddingVertical: space[12] },
  info: { flex: 1, gap: space[4] },
});
