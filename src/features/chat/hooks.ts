import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository } from '@/data';
import { queryKeys } from '@/features/queryKeys';
import { useCurrentTeam } from '@/features/team/CurrentTeam';

export function useMessages() {
  const { team } = useCurrentTeam();
  return useQuery({ queryKey: queryKeys.messages(team.id), queryFn: () => repository.messages.list(team.id) });
}

export function useSendMessage() {
  const client = useQueryClient();
  const { team } = useCurrentTeam();
  return useMutation({
    mutationFn: (text: string) => repository.messages.send(team.id, text),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.messages(team.id) }),
  });
}
