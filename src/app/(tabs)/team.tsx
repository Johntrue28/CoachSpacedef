import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Divider } from '@/components/ui/Divider';
import { MenuRow } from '@/components/ui/MenuRow';
import { PersonRow } from '@/components/ui/PersonRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Tag } from '@/components/ui/Tag';
import { Text } from '@/components/ui/Text';
import { playersOf } from '@/domain/availability';
import { inviteLink } from '@/domain/invites';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useInviteLink, useJoinRequests, useMe, useMembers } from '@/features/team/hooks';
import { playerDetail } from '@/features/team/labels';
import { appUrl, shareLink } from '@/lib/share';
import { color, space } from '@/theme/tokens';

/** F-04: the people in the team. Coaches also see join requests, the invitation link and can manage players. */
export default function TeamScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const meQuery = useMe();
  const membersQuery = useMembers();
  const isCoach = meQuery.data?.role === 'coach' || meQuery.data?.role === 'assistantCoach';
  const requests = useJoinRequests(isCoach);
  const link = useInviteLink(isCoach);
  const [shared, setShared] = useState<{ result: 'copied' | 'failed'; url: string } | null>(null);

  if (meQuery.isError || membersQuery.isError) {
    return <ErrorView onRetry={() => [meQuery, membersQuery].forEach((query) => query.refetch())} />;
  }
  if (!meQuery.data || !membersQuery.data) return <LoadingView />;

  const me = meQuery.data;
  const members = membersQuery.data;
  const players = playersOf(members);
  const coaches = members.filter((member) => member.role !== 'player');
  const pending = requests.data?.length ?? 0;

  const share = async () => {
    if (!link.data) return;
    const url = inviteLink(appUrl(), link.data);
    const result = await shareLink(t('team.shareMessage', { team: team.name, url }), url);
    setShared(result === 'copied' || result === 'failed' ? { result, url } : null);
  };

  const open = (memberId: string) => router.push({ pathname: '/team/player/[id]', params: { id: memberId } });

  return (
    <Screen>
      <ScreenHeader
        overline={t('team.summary', { players: players.length, coaches: coaches.length })}
        overlineHint={t('teams.switchHint')}
        onOverlinePress={() => router.push('/team/switch')}
        title={team.name}
      />
      <Divider tone="strong" height={2} />
      {isCoach && pending > 0 ? (
        <View style={styles.requests}>
          <MenuRow
            label={t('team.requests', { count: pending })}
            value={<Tag variant="accent" label={String(pending)} />}
            onPress={() => router.push('/team/requests')}
          />
          <Divider />
        </View>
      ) : null}
      {isCoach ? (
        <View style={styles.invite}>
          <View style={styles.inviteCopy}>
            <Text variant="title">{t('team.inviteTitle')}</Text>
            <Text color="muted">{t('team.inviteBody')}</Text>
          </View>
          <Button variant="secondary" label={t('team.share')} onPress={share} disabled={!link.data} />
          {shared?.result === 'copied' ? (
            <Text variant="bodyStrong" accessibilityLiveRegion="polite">
              {t('team.linkCopied')}
            </Text>
          ) : null}
          {shared?.result === 'failed' ? (
            <Text variant="bodyStrong" selectable accessibilityLiveRegion="polite">
              {shared.url}
            </Text>
          ) : null}
        </View>
      ) : null}
      <Section label={t('team.coaches', { count: coaches.length })}>
        {coaches.map((coach) => (
          <PersonRow
            key={coach.id}
            name={coach.name}
            detail={coach.id === me.memberId ? `${t(`role.${coach.role}`)} · ${t('common.you')}` : t(`role.${coach.role}`)}
            onPress={me.role === 'coach' && coach.id !== me.memberId ? () => open(coach.id) : undefined}
          />
        ))}
      </Section>
      <Section label={t('team.players', { count: players.length })}>
        {players.map((player) => (
          <PersonRow
            key={player.id}
            name={player.name}
            detail={playerDetail(t, player, isCoach)}
            onPress={isCoach ? () => open(player.id) : undefined}
          />
        ))}
      </Section>
      {isCoach ? (
        <View style={styles.add}>
          <Button variant="secondary" label={t('team.addPlayer')} onPress={() => router.push('/team/player/new')} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  requests: { paddingHorizontal: space[20] },
  invite: { backgroundColor: color.bg.subtle, padding: space[20], gap: space[12] },
  inviteCopy: { gap: space[4] },
  add: { padding: space[20] },
});
