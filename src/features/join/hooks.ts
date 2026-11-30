import AsyncStorage from '@react-native-async-storage/async-storage';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { repository, type JoinKind } from '@/data';
import { useAuth } from '@/features/auth/AuthProvider';
import { queryKeys } from '@/features/queryKeys';

/** Works before signing in: only the team's name and sport. */
export function useInvitePreview(token: string) {
  return useQuery({ queryKey: queryKeys.invitePreview(token), queryFn: () => repository.invites.preview(token), enabled: token !== '' });
}

/** Everything that changes when the person's teams or requests change. */
function useRefreshMine() {
  const client = useQueryClient();
  const { session } = useAuth();
  const userId = session?.userId ?? '';
  return () =>
    Promise.all([
      client.invalidateQueries({ queryKey: queryKeys.myTeams(userId) }),
      client.invalidateQueries({ queryKey: queryKeys.myRequests(userId) }),
    ]);
}

export function useRequestToJoin() {
  const refresh = useRefreshMine();
  return useMutation({
    mutationFn: ({ token, kind, playerName }: { token: string; kind: JoinKind | null; playerName: string | null }) =>
      repository.invites.request(token, kind, playerName),
    onSuccess: async () => {
      await forgetPendingInvite();
      await refresh();
    },
  });
}

export function useCancelRequest() {
  const refresh = useRefreshMine();
  return useMutation({ mutationFn: (requestId: string) => repository.invites.cancel(requestId), onSuccess: refresh });
}

/** Re-reads the person's teams and requests (the "Check again" button while waiting for a coach). */
export function useCheckAgain() {
  return useRefreshMine();
}

// An invitation opened before signing in is kept on the device, so the person comes back to it after signing in.
const pendingInviteKey = 'coachspace.pendingInvite';

export async function rememberPendingInvite(token: string): Promise<void> {
  try {
    await AsyncStorage.setItem(pendingInviteKey, token);
  } catch {
    // Not kept: after signing in the person opens the link again.
  }
}

export async function readPendingInvite(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(pendingInviteKey);
  } catch {
    return null;
  }
}

export async function forgetPendingInvite(): Promise<void> {
  try {
    await AsyncStorage.removeItem(pendingInviteKey);
  } catch {
    // Nothing to do.
  }
}
