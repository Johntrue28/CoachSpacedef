import { useQuery } from '@tanstack/react-query';

import { repository } from '@/data';
import { queryKeys } from '@/features/queryKeys';

export function useTeam() {
  return useQuery({ queryKey: queryKeys.team, queryFn: () => repository.teams.getTeam() });
}

export function useMe() {
  return useQuery({ queryKey: queryKeys.me, queryFn: () => repository.teams.getCurrentMember() });
}

export function useMembers() {
  return useQuery({ queryKey: queryKeys.members, queryFn: () => repository.teams.listMembers() });
}
