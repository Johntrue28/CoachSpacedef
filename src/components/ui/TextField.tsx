import { WarningCircleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { color, space, type } from '@/theme/tokens';

import { Text } from './Text';

interface TextFieldProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label: string;
  /** Shown under the field with an icon: never colour alone. */
  error?: string;
  tone?: 'light' | 'dark';
}

/** A labelled one-line input, 56 high, square corners. The focused field gets a thicker border. */
export function TextField({ label, error, tone = 'light', onFocus, onBlur, ...rest }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const dark = tone === 'dark';
  return (
    <View style={styles.root}>
      <Text variant="label" color={dark ? 'inverseMuted' : 'muted'}>
        {label}
      </Text>
      <TextInput
        {...rest}
        accessibilityLabel={label}
        aria-invalid={error ? true : undefined}
        placeholderTextColor={dark ? color.text.inverseMuted : color.text.muted}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          dark ? styles.dark : styles.light,
          focused && (dark ? styles.focusedDark : styles.focusedLight),
        ]}
      />
      {error ? (
        <View style={styles.error} accessibilityLiveRegion="polite">
          <WarningCircleIcon size={16} weight="bold" color={dark ? color.text.inverse : color.text.default} />
          <Text variant="bodyStrong" color={dark ? 'inverse' : 'default'} style={styles.errorText}>
            {error}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[8] },
  input: {
    ...type.title,
    minHeight: 56,
    paddingHorizontal: space[16],
    borderWidth: 1,
  },
  light: { backgroundColor: color.bg.default, borderColor: color.border.default, color: color.text.default },
  dark: { backgroundColor: color.bg.inverseSubtle, borderColor: color.border.inverse, color: color.text.inverse },
  focusedLight: { borderWidth: 2, borderColor: color.border.strong, paddingHorizontal: space[16] - 1 },
  focusedDark: { borderWidth: 2, borderColor: color.text.inverse, paddingHorizontal: space[16] - 1 },
  error: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  errorText: { flexShrink: 1 },
});
