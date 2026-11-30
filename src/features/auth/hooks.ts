import { useMutation, useQueryClient } from '@tanstack/react-query';

import { repository, type Sport } from '@/data';
import { forgetPushRegistration } from '@/lib/notifications';
import { queryKeys } from '@/features/queryKeys';
import { useLanguage } from '@/i18n';

import { useAuth } from './AuthProvider';

export function useSendCode() {
  return useMutation({ mutationFn: (email: string) => repository.auth.sendCode(email) });
}

export function useVerifyCode() {
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) => repository.auth.verifyCode(email, code),
  });
}

export function useSaveName() {
  const client = useQueryClient();
  const { session } = useAuth();
  const language = useLanguage();
  return useMutation({
    mutationFn: (name: string) => repository.auth.saveProfile(name, language),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.profile(session?.userId ?? '') }),
  });
}

export function useCreateTeam() {
  const client = useQueryClient();
  const { session } = useAuth();
  return useMutation({
    mutationFn: ({ name, sport }: { name: string; sport: Sport }) => repository.teams.create(name, sport),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.myTeams(session?.userId ?? '') }),
  });
}

export function useSignOut() {
  return useMutation({
    mutationFn: async () => {
      // While still signed in: this device stops getting the person's pushes.
      await forgetPushRegistration();
      await repository.auth.signOut();
    },
  });
}

/** Saves the interface language in the profile, so notifications use it too (F-15). */
export function useSaveLanguage() {
  return useMutation({ mutationFn: (language: string) => repository.auth.saveLanguage(language) });
}
