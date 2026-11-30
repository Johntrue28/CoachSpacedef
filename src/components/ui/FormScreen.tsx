import { CaretLeftIcon } from 'phosphor-react-native';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, space, touchTarget } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

interface FormScreenProps {
  /** "dark": the whole screen is black (sign in). "light": a black heading block over a white form. */
  tone: 'dark' | 'light';
  overline: string;
  title: string;
  body?: string;
  children: ReactNode;
  /** The screen's one primary action, kept above the keyboard. */
  footer: ReactNode;
  /** Shows a back button (screens opened from inside the app). */
  onBack?: () => void;
}

/** The frame of the screens that get a person into the app: a big title, a few fields, one action. */
export function FormScreen({ tone, overline, title, body, children, footer, onBack }: FormScreenProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const dark = tone === 'dark';
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: dark ? color.bg.inverse : color.bg.default }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.column}>
          <View style={[styles.heading, { paddingTop: insets.top + (onBack ? space[8] : space[64]) }]}>
            {onBack ? (
              <Touchable role="button" ring="inverse" accessibilityLabel={t('common.back')} onPress={onBack} style={styles.back}>
                <CaretLeftIcon size={24} weight="bold" color={color.text.inverse} />
              </Touchable>
            ) : null}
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
  back: { width: touchTarget, height: touchTarget, marginLeft: -space[12], alignItems: 'center', justifyContent: 'center' },
  fields: { paddingHorizontal: space[20], paddingTop: space[24], gap: space[16] },
  fieldsLight: { backgroundColor: color.bg.default },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], gap: space[12] },
});
