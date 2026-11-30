import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { FormScreen } from '@/components/ui/FormScreen';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { Touchable } from '@/components/ui/Touchable';
import { AuthError } from '@/data';
import { useSendCode, useVerifyCode } from '@/features/auth/hooks';
import { space, touchTarget } from '@/theme/tokens';

const resendAfterSeconds = 30;

/** F-01: the six-digit code from the email. Signing in moves the person on automatically. */
export default function CodeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const verify = useVerifyCode();
  const resend = useSendCode();
  const [code, setCode] = useState('');
  const [sentAt, setSentAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const wait = Math.max(0, resendAfterSeconds - Math.floor((now - sentAt) / 1000));

  const submit = (value = code) => {
    if (value.length === 6) verify.mutate({ email, code: value });
  };

  // Opened without an email (after signing out, or from an old link): start again from the email.
  if (!email) return <Redirect href="/sign-in" />;

  const failure = verify.error ?? resend.error;
  const error = failure instanceof AuthError ? t(`auth.errors.${failure.kind}`) : failure ? t('auth.errors.unknown') : undefined;

  return (
    <FormScreen
      tone="dark"
      overline="CoachSpace"
      title={t('auth.codeTitle')}
      body={t('auth.codeBody', { email })}
      footer={<Button label={t('auth.verify')} onPress={() => submit()} disabled={verify.isPending || code.length !== 6} />}>
      <TextField
        tone="dark"
        label={t('auth.code')}
        value={code}
        onChangeText={(value) => {
          const digits = value.replace(/\D/g, '').slice(0, 6);
          setCode(digits);
          if (verify.isError) verify.reset();
          // The code is complete: sign in without another tap.
          if (digits.length === 6) submit(digits);
        }}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        error={error}
      />
      {resend.isSuccess && wait > 0 ? (
        <Text color="inverse" accessibilityLiveRegion="polite">
          {t('auth.resent')}
        </Text>
      ) : null}
      <Touchable
        role="button"
        ring="inverse"
        disabled={wait > 0 || resend.isPending}
        onPress={() =>
          resend.mutate(email, {
            onSuccess: () => {
              setSentAt(Date.now());
              setNow(Date.now());
            },
          })
        }
        style={styles.link}>
        <Text variant="bodyStrong" color="inverse">
          {wait > 0 ? t('auth.resendIn', { seconds: wait }) : t('auth.resend')}
        </Text>
      </Touchable>
      <Touchable role="button" ring="inverse" onPress={() => router.back()} style={styles.link}>
        <Text variant="bodyStrong" color="inverseMuted">
          {t('auth.otherEmail')}
        </Text>
      </Touchable>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start', paddingVertical: space[8] },
});
