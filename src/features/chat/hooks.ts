import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository } from '@/data';
import { queryKeys } from '@/features/queryKeys';

export function useMessages() {
  return useQuery({ queryKey: queryKeys.messages, queryFn: () => repository.messages.list() });
}

export function useSendMessage() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (text: string) => repository.messages.send(text),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.messages }),
  });
}
