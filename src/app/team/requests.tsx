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
import { TopBar } from '@/components/ui/TopBar';
import type { JoinRequest, Member } from '@/data';
import { playersOf } from '@/domain/availability';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useDecideRequest, useJoinRequests, useMe, useMembers } from '@/features/team/hooks';
import { space } from '@/theme/tokens';

/** F-03: coaches approve or reject who asked to join, linking a request to a player already on the roster. */
export default function JoinRequestsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const me = useMe();
  const isCoach = me.data?.role === 'coach' || me.data?.role === 'assistantCoach';
  const requests = useJoinRequests(isCoach);
  const members = useMembers();

  if (me.isError || requests.isError || members.isError) {
    return <ErrorView onRetry={() => [me, requests, members].forEach((query) => query.refetch())} />;
  }
  if (!me.data) return <LoadingView />;
  if (!isCoach) return <NoAccessView onBack={() => router.back()} />;
  if (!requests.data || !members.data) return <LoadingView />;

  return (
    <Screen>
      <TopBar title={team.name} onBack={() => router.back()} />
      <View style={styles.body}>
        <Text variant="displayTitle" accessibilityRole="header">
          {t('requests.title')}
        </Text>
        {requests.data.length === 0 ? <Text color="muted">{t('requests.empty')}</Text> : null}
        {requests.data.map((request, index) => (
          <View key={request.id} style={styles.request}>
            {index > 0 ? <Divider /> : null}
            <RequestCard request={request} players={playersOf(members.data)} />
          </View>
        ))}
      </View>
    </Screen>
  );
}

/** Players a request could be: for a player's own request only roster entries without an account. */
function candidatesFor(request: JoinRequest, players: Member[]): Member[] {
  const open = request.kind === 'player' ? players.filter((player) => !player.userId) : players;
  const name = request.playerName.trim().toLowerCase();
  // The likeliest match first: same name, then same first word.
  const score = (player: Member) => {
    const candidate = player.name.toLowerCase();
    if (candidate === name) return 0;
    if (candidate.split(' ')[0] === name.split(' ')[0]) return 1;
    return 2;
  };
  return [...open].sort((a, b) => score(a) - score(b) || a.name.localeCompare(b.name));
}

function RequestCard({ request, players }: { request: JoinRequest; players: Member[] }) {
  const { t } = useTranslation();
  const decide = useDecideRequest();
  const candidates = candidatesFor(request, players);
  const exact = candidates.find((player) => player.name.toLowerCase() === request.playerName.trim().toLowerCase());
  const [choice, setChoice] = useState<string | null>(exact?.id ?? null);

  return (
    <View style={styles.card} role="group" aria-label={request.requesterName || request.playerName}>
      <View style={styles.copy}>
        <Text variant="title">{request.requesterName || request.playerName}</Text>
        <Text color="muted">{request.kind === 'guardian' ? t('requests.asGuardian', { name: request.playerName }) : t('requests.asPlayer')}</Text>
      </View>
      <View style={styles.group} role="radiogroup" accessibilityLabel={t('requests.who')}>
        <Text variant="label" color="muted">
          {t('requests.who')}
        </Text>
        <ChoiceRow label={t('requests.newPlayer', { name: request.playerName })} selected={choice === null} onPress={() => setChoice(null)} />
        {candidates.slice(0, 5).map((player) => (
          <ChoiceRow key={player.id} label={t('requests.linkTo', { name: player.name })} selected={choice === player.id} onPress={() => setChoice(player.id)} />
        ))}
      </View>
      {decide.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
      <Button
        label={t('requests.approve')}
        disabled={decide.isPending}
        onPress={() => decide.mutate({ requestId: request.id, approve: true, existingMemberId: choice })}
      />
      <Button
        variant="secondary"
        label={t('requests.reject')}
        disabled={decide.isPending}
        onPress={() => decide.mutate({ requestId: request.id, approve: false, existingMemberId: null })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[32], gap: space[24] },
  request: { gap: space[24] },
  card: { gap: space[12] },
  copy: { gap: space[4] },
  group: { gap: space[8] },
});
