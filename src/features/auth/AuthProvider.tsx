import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { repository, type Profile, type Session, type Team } from '@/data';
import { queryKeys } from '@/features/queryKeys';

/**
 * Where the person is in getting into the app. The root layout shows only the screens of the current stage:
 * signedOut → sign in with a code; needsName → give a name; needsTeam → create a team; ready → the app.
 */
export type AuthStage = 'loading' | 'error' | 'signedOut' | 'needsName' | 'needsTeam' | 'ready';

interface AuthState {
  stage: AuthStage;
  session: Session | null;
  profile: Profile | null;
  teams: Team[];
  retry: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  // undefined = not known yet; null = signed out.
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    repository.auth
      .getSession()
      .then((current) => active && setSession(current))
      .catch(() => active && setSession(null));
    const stop = repository.auth.onSessionChange((next) => {
      setSession((previous) => {
        // Data of one person must never show for another: drop every cached query when the account changes.
        if (previous?.userId !== next?.userId) client.clear();
        return next;
      });
    });
    return () => {
      active = false;
      stop();
    };
  }, [client]);

  const userId = session?.userId;
  const profile = useQuery({
    queryKey: queryKeys.profile(userId ?? ''),
    queryFn: () => repository.auth.getProfile(),
    enabled: userId !== undefined,
  });
  const teams = useQuery({
    queryKey: queryKeys.myTeams(userId ?? ''),
    queryFn: () => repository.teams.listMine(),
    enabled: userId !== undefined && profile.data != null,
  });

  let stage: AuthStage;
  if (session === undefined) stage = 'loading';
  else if (session === null) stage = 'signedOut';
  else if (profile.isError || teams.isError) stage = 'error';
  else if (profile.isPending) stage = 'loading';
  else if (profile.data === null) stage = 'needsName';
  else if (teams.isPending) stage = 'loading';
  else if (teams.data.length === 0) stage = 'needsTeam';
  else stage = 'ready';

  const value: AuthState = {
    stage,
    session: session ?? null,
    profile: profile.data ?? null,
    teams: teams.data ?? [],
    retry: () => {
      profile.refetch();
      teams.refetch();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
