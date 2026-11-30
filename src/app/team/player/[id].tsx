import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { PersonRow } from '@/components/ui/PersonRow';
import { Screen } from '@/components/ui/Screen';
import { ErrorView, LoadingView, NoAccessView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { TopBar } from '@/components/ui/TopBar';
import type { Member } from '@/data';
import { cleanPlayer } from '@/domain/sports';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useMe, useMembers, useRemoveGuardian, useRemoveMember, useUpdateMember } from '@/features/team/hooks';
import { PlayerFields, type PlayerDraft } from '@/features/team/PlayerFields';
import { space } from '@/theme/tokens';

/** F-04: a coach edits a player, sees who answers for them, changes a coach's role, or removes someone. */
export default function MemberScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const me = useMe();
  const members = useMembers();

  if (me.isError || members.isError) return <ErrorView onRetry={() => [me, members].forEach((query) => query.refetch())} />;
  if (!me.data || !members.data) return <LoadingView />;
  const isCoach = me.data.role === 'coach' || me.data.role === 'assistantCoach';
  const member = members.data.find((candidate) => candidate.id === id);
  if (!isCoach || !member) return <NoAccessView onBack={() => router.back()} />;

  return <MemberEditor member={member} isHeadCoach={me.data.role === 'coach'} onDone={() => router.back()} />;
}

function MemberEditor({ member, isHeadCoach, onDone }: { member: Member; isHeadCoach: boolean; onDone: () => void }) {
  const { t } = useTranslation();
  const { team } = useCurrentTeam();
  const update = useUpdateMember();
  const remove = useRemoveMember();
  const removeGuardian = useRemoveGuardian();
  const [draft, setDraft] = useState<PlayerDraft>({
    name: member.name,
    number: member.number !== undefined ? String(member.number) : '',
    position: member.position ?? null,
  });
  const [tried, setTried] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const isPlayer = member.role === 'player';
  const cleaned = cleanPlayer(draft);

  const save = () => {
    setTried(true);
    if (cleaned.valid) update.mutate({ memberId: member.id, changes: cleaned.value }, { onSuccess: onDone });
  };
  const failed = update.isError || remove.isError || removeGuardian.isError;

  return (
    <Screen
      footer={
        isPlayer ? (
          <View style={styles.footer}>
            <Button label={t('player.save')} onPress={save} disabled={update.isPending} />
          </View>
        ) : undefined
      }>
      <TopBar title={team.name} onBack={onDone} />
      <View style={styles.body}>
        <Text variant="displayTitle" accessibilityRole="header" numberOfLines={2}>
          {isPlayer ? t('player.editTitle') : member.name}
        </Text>
        {failed ? (
          <Text variant="bodyStrong" accessibilityLiveRegion="polite">
            {t('common.actionFailed')}
          </Text>
        ) : null}
        {isPlayer ? (
          <PlayerFields sport={team.sport} draft={draft} onChange={setDraft} errors={tried ? cleaned.errors : {}} />
        ) : (
          <View style={styles.group}>
            <Text variant="label" color="muted">
              {t('player.role')}
            </Text>
            <Text variant="title">{t(`role.${member.role}`)}</Text>
            {isHeadCoach ? (
              <Button
                variant="secondary"
                label={member.role === 'coach' ? t('player.makeAssistant') : t('player.makeCoach')}
                disabled={update.isPending}
                onPress={() =>
                  update.mutate({ memberId: member.id, changes: { role: member.role === 'coach' ? 'assistantCoach' : 'coach' } }, { onSuccess: onDone })
                }
              />
            ) : null}
          </View>
        )}
        {isPlayer ? (
          <View style={styles.group}>
            <Text variant="label" color="muted">
              {t('player.guardians')}
            </Text>
            {member.guardians.length === 0 ? <Text color="muted">{t('player.noGuardians')}</Text> : null}
            {member.guardians.map((guardian) => (
              <View key={guardian.userId}>
                <PersonRow name={guardian.name} detail={t('role.guardian')} />
                <Button
                  variant="secondary"
                  label={t('player.removeGuardian', { name: guardian.name })}
                  disabled={removeGuardian.isPending}
                  onPress={() => removeGuardian.mutate({ memberId: member.id, userId: guardian.userId })}
                />
              </View>
            ))}
          </View>
        ) : null}
        <Divider />
        {confirming ? (
          <View style={styles.group}>
            <Text variant="bodyStrong">{t('player.removeConfirm', { name: member.name })}</Text>
            <Button
              label={t('player.removeConfirmButton', { name: member.name })}
              disabled={remove.isPending}
              onPress={() => remove.mutate(member.id, { onSuccess: onDone })}
            />
            <Button variant="secondary" label={t('common.cancel')} onPress={() => setConfirming(false)} />
          </View>
        ) : (
          <Button variant="secondary" label={t('player.remove')} onPress={() => setConfirming(true)} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[32], gap: space[24] },
  group: { gap: space[8] },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], paddingBottom: space[32], gap: space[8] },
});
