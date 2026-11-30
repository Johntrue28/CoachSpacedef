import { useTranslation } from 'react-i18next';

import { Divider } from '@/components/ui/Divider';
import { PersonRow } from '@/components/ui/PersonRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import type { Member } from '@/data';
import { playersOf } from '@/domain/availability';
import { useMe, useMembers, useTeam } from '@/features/team/hooks';

/** The people in the team: coaches first, then players. */
export default function TeamScreen() {
  const { t } = useTranslation();
  const teamQuery = useTeam();
  const meQuery = useMe();
  const membersQuery = useMembers();
  const queries = [teamQuery, meQuery, membersQuery];

  if (queries.some((query) => query.isError)) {
    return <ErrorView onRetry={() => queries.forEach((query) => query.refetch())} />;
  }
  if (!teamQuery.data || !meQuery.data || !membersQuery.data) return <LoadingView />;

  const team = teamQuery.data;
  const me = meQuery.data;
  const members = membersQuery.data;
  const players = playersOf(members);
  const coaches = members.filter((member) => member.role !== 'player');
  const playerDetail = (player: Member) =>
    [
      player.number !== undefined ? `#${player.number}` : undefined,
      player.position,
      player.guardianName ? t('team.guardian', { name: player.guardianName }) : undefined,
    ]
      .filter(Boolean)
      .join(' · ');

  return (
    <Screen>
      <ScreenHeader overline={t('team.summary', { players: players.length, coaches: coaches.length })} title={team.name} />
      <Divider tone="strong" height={2} />
      <Section label={t('team.coaches', { count: coaches.length })}>
        {coaches.map((coach) => (
          <PersonRow
            key={coach.id}
            name={coach.name}
            detail={coach.id === me.id ? `${t(`role.${coach.role}`)} · ${t('common.you')}` : t(`role.${coach.role}`)}
          />
        ))}
      </Section>
      <Section label={t('team.players', { count: players.length })}>
        {players.map((player) => (
          <PersonRow key={player.id} name={player.name} detail={playerDetail(player)} />
        ))}
      </Section>
    </Screen>
  );
}
