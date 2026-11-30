import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { ErrorView, LoadingView, NoAccessView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { TopBar } from '@/components/ui/TopBar';
import type { ChatMode, Sport } from '@/data';
import { inviteLink } from '@/domain/invites';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { sports } from '@/features/team/CreateTeamForm';
import { useCreateCoachInvite, useMe, useResetInviteLink, useUpdateTeam } from '@/features/team/hooks';
import { appUrl, shareLink } from '@/lib/share';
import { space } from '@/theme/tokens';

const reminderChoices: (number | null)[] = [null, 12, 24, 48];

/** F-02: what a coach can change about the team, plus the coach invitation and a fresh member link. */
export default function TeamSettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const me = useMe();
  const update = useUpdateTeam();
  const coachInvite = useCreateCoachInvite();
  const reset = useResetInviteLink();
  const [name, setName] = useState(team.name);
  const [sport, setSport] = useState<Sport>(team.sport);
  const [reminderHours, setReminderHours] = useState<number | null>(team.reminderHours);
  const [chatMode, setChatMode] = useState<ChatMode>(team.chatMode);
  const [tried, setTried] = useState(false);
  const [coachLink, setCoachLink] = useState<{ result: 'copied' | 'failed'; url: string } | null>(null);

  if (me.isError) return <ErrorView onRetry={() => me.refetch()} />;
  if (!me.data) return <LoadingView />;
  const isCoach = me.data.role === 'coach' || me.data.role === 'assistantCoach';
  if (!isCoach) return <NoAccessView onBack={() => router.back()} />;

  const clean = name.trim().replace(/\s+/g, ' ');
  const save = () => {
    setTried(true);
    if (clean.length === 0) return;
    update.mutate({ name: clean, sport, reminderHours, chatMode });
  };
  const shareCoachLink = () =>
    coachInvite.mutate(undefined, {
      onSuccess: async (token) => {
        const url = inviteLink(appUrl(), token);
        const result = await shareLink(t('team.shareMessage', { team: team.name, url }), url);
        setCoachLink(result === 'copied' || result === 'failed' ? { result, url } : null);
      },
    });

  const footer = (
    <View style={styles.footer}>
      {update.isSuccess ? (
        <Text variant="bodyStrong" accessibilityLiveRegion="polite">
          {t('common.saved')}
        </Text>
      ) : null}
      {update.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
      <Button label={t('player.save')} onPress={save} disabled={update.isPending} />
    </View>
  );

  return (
    <Screen footer={footer}>
      <TopBar title={team.name} onBack={() => router.back()} />
      <View style={styles.body}>
        <Text variant="displayTitle" accessibilityRole="header">
          {t('settings.title')}
        </Text>
        <TextField
          label={t('settings.teamName')}
          value={name}
          onChangeText={(value) => {
            setName(value);
            update.reset();
          }}
          maxLength={60}
          error={tried && clean.length === 0 ? t('start.nameRequired') : undefined}
        />
        <View style={styles.group} role="radiogroup" accessibilityLabel={t('settings.sport')}>
          <Text variant="label" color="muted">
            {t('settings.sport')}
          </Text>
          {sports.map((option) => (
            <ChoiceRow key={option} label={t(`sport.${option}`)} selected={sport === option} onPress={() => setSport(option)} />
          ))}
        </View>
        <View style={styles.group} role="radiogroup" accessibilityLabel={t('settings.reminder')}>
          <Text variant="label" color="muted">
            {t('settings.reminder')}
          </Text>
          {reminderChoices.map((hours) => (
            <ChoiceRow
              key={String(hours)}
              label={hours === null ? t('settings.reminderOff') : t('settings.reminderHours', { count: hours })}
              selected={reminderHours === hours}
              onPress={() => setReminderHours(hours)}
            />
          ))}
        </View>
        <View style={styles.group} role="radiogroup" accessibilityLabel={t('settings.chat')}>
          <Text variant="label" color="muted">
            {t('settings.chat')}
          </Text>
          <ChoiceRow label={t('settings.chatOpen')} selected={chatMode === 'open'} onPress={() => setChatMode('open')} />
          <ChoiceRow label={t('settings.chatCoaches')} selected={chatMode === 'coachesOnly'} onPress={() => setChatMode('coachesOnly')} />
        </View>
        <Divider />
        {me.data.role === 'coach' ? (
          <View style={styles.group}>
            <Text variant="title">{t('settings.inviteCoach')}</Text>
            <Text color="muted">{t('settings.inviteCoachBody')}</Text>
            <Button variant="secondary" label={t('settings.shareCoachLink')} onPress={shareCoachLink} disabled={coachInvite.isPending} />
            {coachLink ? (
              <Text variant="bodyStrong" selectable accessibilityLiveRegion="polite">
                {coachLink.result === 'copied' ? t('team.linkCopied') : coachLink.url}
              </Text>
            ) : null}
            {coachInvite.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
          </View>
        ) : null}
        <View style={styles.group}>
          <Text variant="title">{t('settings.resetLink')}</Text>
          <Text color="muted">{t('settings.resetLinkBody')}</Text>
          <Button variant="secondary" label={t('settings.resetLink')} onPress={() => reset.mutate()} disabled={reset.isPending} />
          {reset.isSuccess ? (
            <Text variant="bodyStrong" accessibilityLiveRegion="polite">
              {t('settings.resetDone')}
            </Text>
          ) : null}
          {reset.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[32], gap: space[24] },
  group: { gap: space[8] },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], paddingBottom: space[32], gap: space[8] },
});
