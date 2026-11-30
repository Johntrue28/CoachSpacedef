import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { FormScreen } from '@/components/ui/FormScreen';
import { TextField } from '@/components/ui/TextField';
import { useSaveName } from '@/features/auth/hooks';

/** F-01: the first time, the person gives the name the team will see. */
export default function NameScreen() {
  const { t } = useTranslation();
  const save = useSaveName();
  const [name, setName] = useState('');
  const [tried, setTried] = useState(false);

  const clean = name.trim().replace(/\s+/g, ' ');
  const submit = () => {
    setTried(true);
    if (clean.length > 0) save.mutate(clean);
  };

  const error = tried && clean.length === 0 ? t('profile.nameRequired') : save.isError ? t('common.actionFailed') : undefined;

  return (
    <FormScreen
      tone="light"
      overline="CoachSpace"
      title={t('profile.title')}
      body={t('profile.body')}
      footer={<Button label={t('profile.continue')} onPress={submit} disabled={save.isPending} />}>
      <TextField
        label={t('profile.name')}
        value={name}
        onChangeText={setName}
        onSubmitEditing={submit}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        maxLength={80}
        returnKeyType="done"
        error={error}
      />
    </FormScreen>
  );
}
