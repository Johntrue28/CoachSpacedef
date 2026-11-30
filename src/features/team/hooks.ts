import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository, type PlayerInput, type Role, type TeamSettings } from '@/data';
import { useAuth } from '@/features/auth/AuthProvider';
import { queryKeys } from '@/features/queryKeys';

import { useCurrentTeam } from './CurrentTeam';

export function useMe() {
  const { team } = useCurrentTeam();
  return useQuery({ queryKey: queryKeys.me(team.id), queryFn: () => repository.teams.getMe(team.id) });
}

export function useMembers() {
  const { team } = useCurrentTeam();
  return useQuery({ queryKey: queryKeys.members(team.id), queryFn: () => repository.teams.listMembers(team.id) });
}

/** Coaches and assistant coaches manage the team; the database enforces the same rule. */
export function useIsCoach(): boolean {
  const me = useMe();
  return me.data?.role === 'coach' || me.data?.role === 'assistantCoach';
}

/** Invalidates everything that shows the team's people. */
function useRefreshTeam() {
  const client = useQueryClient();
  const { team } = useCurrentTeam();
  const { session } = useAuth();
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: queryKeys.members(team.id) }),
      client.invalidateQueries({ queryKey: queryKeys.me(team.id) }),
      client.invalidateQueries({ queryKey: queryKeys.schedule(team.id) }),
      client.invalidateQueries({ queryKey: queryKeys.joinRequests(team.id) }),
      client.invalidateQueries({ queryKey: queryKeys.myTeams(session?.userId ?? '') }),
    ]);
}

export function useUpdateTeam() {
  const { team } = useCurrentTeam();
  const refresh = useRefreshTeam();
  return useMutation({
    mutationFn: (settings: Partial<TeamSettings>) => repository.teams.update(team.id, settings),
    onSuccess: refresh,
  });
}

export function useAddPlayer() {
  const { team } = useCurrentTeam();
  const refresh = useRefreshTeam();
  return useMutation({ mutationFn: (player: PlayerInput) => repository.teams.addPlayer(team.id, player), onSuccess: refresh });
}

export function useUpdateMember() {
  const refresh = useRefreshTeam();
  return useMutation({
    mutationFn: ({ memberId, changes }: { memberId: string; changes: Partial<PlayerInput> & { role?: Role } }) =>
      repository.teams.updateMember(memberId, changes),
    onSuccess: refresh,
  });
}

export function useRemoveMember() {
  const refresh = useRefreshTeam();
  return useMutation({ mutationFn: (memberId: string) => repository.teams.removeMember(memberId), onSuccess: refresh });
}

export function useRemoveGuardian() {
  const refresh = useRefreshTeam();
  return useMutation({
    mutationFn: ({ memberId, userId }: { memberId: string; userId: string }) => repository.teams.removeGuardian(memberId, userId),
    onSuccess: refresh,
  });
}

export function useJoinRequests(enabled: boolean) {
  const { team } = useCurrentTeam();
  return useQuery({
    queryKey: queryKeys.joinRequests(team.id),
    queryFn: () => repository.invites.listForTeam(team.id),
    enabled,
  });
}

export function useDecideRequest() {
  const refresh = useRefreshTeam();
  return useMutation({
    mutationFn: ({ requestId, approve, existingMemberId }: { requestId: string; approve: boolean; existingMemberId: string | null }) =>
      repository.invites.decide(requestId, approve, existingMemberId),
    onSuccess: refresh,
  });
}

export function useInviteLink(enabled: boolean) {
  const { team } = useCurrentTeam();
  return useQuery({ queryKey: queryKeys.inviteLink(team.id), queryFn: () => repository.invites.getLink(team.id), enabled });
}

export function useResetInviteLink() {
  const client = useQueryClient();
  const { team } = useCurrentTeam();
  return useMutation({
    mutationFn: () => repository.invites.resetLink(team.id),
    onSuccess: (token) => client.setQueryData(queryKeys.inviteLink(team.id), token),
  });
}

export function useCreateCoachInvite() {
  const { team } = useCurrentTeam();
  return useMutation({ mutationFn: () => repository.invites.createCoachInvite(team.id) });
}
