import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { FormScreen } from '@/components/ui/FormScreen';
import { TextField } from '@/components/ui/TextField';
import { AuthError } from '@/data';
import { useSendCode } from '@/features/auth/hooks';

/** F-01: email → a code by email. No password. */
export default function SignInScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const sendCode = useSendCode();
  const [email, setEmail] = useState('');

  const submit = () => {
    const address = email.trim().toLowerCase();
    sendCode.mutate(address, {
      onSuccess: () => router.push({ pathname: '/code', params: { email: address } }),
    });
  };

  const error = sendCode.error instanceof AuthError ? t(`auth.errors.${sendCode.error.kind}`) : sendCode.error ? t('auth.errors.unknown') : undefined;

  return (
    <FormScreen
      tone="dark"
      overline="CoachSpace"
      title={t('auth.signInTitle')}
      body={t('auth.signInBody')}
      footer={<Button label={t('auth.sendCode')} onPress={submit} disabled={sendCode.isPending || email.trim() === ''} />}>
      <TextField
        tone="dark"
        label={t('auth.email')}
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          if (sendCode.isError) sendCode.reset();
        }}
        onSubmitEditing={submit}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        error={error}
      />
    </FormScreen>
  );
}
