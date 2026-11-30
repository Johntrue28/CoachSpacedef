import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/AuthProvider';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { CreateTeamForm } from '@/features/team/CreateTeamForm';

/** Another team for someone already in one: created, then shown at once. */
export default function NewTeamScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { profile } = useAuth();
  const { choose } = useCurrentTeam();
  return (
    <CreateTeamForm
      overline={profile?.name ?? t('teams.title')}
      onBack={() => router.back()}
      onCreated={(teamId) => {
        choose(teamId);
        router.dismissTo('/');
      }}
    />
  );
}
