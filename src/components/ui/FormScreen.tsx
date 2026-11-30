import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';

interface FormScreenProps {
  /** "dark": the whole screen is black (sign in). "light": a black heading block over a white form. */
  tone: 'dark' | 'light';
  overline: string;
  title: string;
  body?: string;
  children: ReactNode;
  /** The screen's one primary action, kept above the keyboard. */
  footer: ReactNode;
}

/** The frame of the screens that get a person into the app: a big title, a few fields, one action. */
export function FormScreen({ tone, overline, title, body, children, footer }: FormScreenProps) {
  const insets = useSafeAreaInsets();
  const dark = tone === 'dark';
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: dark ? color.bg.inverse : color.bg.default }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.column}>
          <View style={[styles.heading, { paddingTop: insets.top + space[64] }]}>
            <Text variant="label" color="inverseMuted">
              {overline}
            </Text>
            <Text variant="displayXl" color="inverse" accessibilityRole="header">
              {title}
            </Text>
            {body ? <Text color="inverseMuted">{body}</Text> : null}
          </View>
          <View style={[styles.fields, !dark && styles.fieldsLight]}>{children}</View>
        </View>
      </ScrollView>
      <View style={[styles.column, styles.footer, { paddingBottom: Math.max(insets.bottom, space[16]) + space[16] }]}>
        {footer}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1 },
  column: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  heading: { backgroundColor: color.bg.inverse, paddingHorizontal: space[20], paddingBottom: space[24], gap: space[8] },
  fields: { paddingHorizontal: space[20], paddingTop: space[24], gap: space[16] },
  fieldsLight: { backgroundColor: color.bg.default },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], gap: space[12] },
});
