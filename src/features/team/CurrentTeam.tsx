import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { LoadingView } from '@/components/ui/StateView';
import type { Team } from '@/data';
import { useAuth } from '@/features/auth/AuthProvider';

interface CurrentTeam {
  team: Team;
  teams: Team[];
  /** Shows another of the person's teams everywhere, and remembers it on this device. */
  choose: (teamId: string) => void;
}

const CurrentTeamContext = createContext<CurrentTeam | null>(null);
const storageKey = (userId: string) => `coachspace.team.${userId}`;

/** The team every screen shows. Screens that use it exist only once the person is in a team. */
export function CurrentTeamProvider({ children }: { children: ReactNode }) {
  const { teams, session } = useAuth();
  const userId = session?.userId ?? '';
  // undefined = not read from the device yet.
  const [chosen, setChosen] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey(userId))
      .then((value) => active && setChosen(value))
      .catch(() => active && setChosen(null));
    return () => {
      active = false;
    };
  }, [userId]);

  // Before the person is in a team (signing in, waiting) there is nothing to provide.
  if (teams.length === 0) return <CurrentTeamContext.Provider value={null}>{children}</CurrentTeamContext.Provider>;
  if (chosen === undefined) return <LoadingView />;

  const team = teams.find((candidate) => candidate.id === chosen) ?? teams[0];
  const choose = (teamId: string) => {
    setChosen(teamId);
    AsyncStorage.setItem(storageKey(userId), teamId).catch(() => {
      // Not remembered after a restart, but the switch still applies now.
    });
  };

  return <CurrentTeamContext.Provider value={{ team, teams, choose }}>{children}</CurrentTeamContext.Provider>;
}

export function useCurrentTeam(): CurrentTeam {
  const value = useContext(CurrentTeamContext);
  if (!value) throw new Error('useCurrentTeam must be used inside CurrentTeamProvider');
  return value;
}
