import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { FormScreen } from '@/components/ui/FormScreen';
import { TextField } from '@/components/ui/TextField';
import { tokenFromLink } from '@/domain/invites';

/** F-03: paste an invitation link (when it did not open the app by itself). */
export default function PasteLinkScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [link, setLink] = useState('');
  const [tried, setTried] = useState(false);
  const token = tokenFromLink(link);

  const submit = () => {
    setTried(true);
    if (token) router.push({ pathname: '/join/[token]', params: { token } });
  };

  return (
    <FormScreen
      tone="light"
      overline="CoachSpace"
      title={t('join.pasteTitle')}
      body={t('join.pasteBody')}
      onBack={router.canGoBack() ? () => router.back() : undefined}
      footer={<Button label={t('join.continue')} onPress={submit} />}>
      <TextField
        label={t('join.link')}
        value={link}
        onChangeText={setLink}
        onSubmitEditing={submit}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        error={tried && !token ? t('join.notALink') : undefined}
      />
    </FormScreen>
  );
}
