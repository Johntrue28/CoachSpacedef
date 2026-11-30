import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { LoadingView, NoAccessView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { TopBar } from '@/components/ui/TopBar';
import { addDays, atLocal, checkEventForm, dayKey, formatClock, isoWeekday, parseTime } from '@/domain/events';
import { EventForm, type EventDraft } from '@/features/events/EventForm';
import { useCreateEvent, useCreateSeries } from '@/features/events/hooks';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useMe } from '@/features/team/hooks';
import { space } from '@/theme/tokens';

function emptyDraft(): EventDraft {
  const day = dayKey(new Date());
  return {
    type: 'training',
    title: '',
    day,
    start: '18:00',
    end: '19:30',
    place: '',
    venue: 'home',
    note: '',
    repeat: false,
    weekdays: [isoWeekday(day)],
    weeks: 12,
    until: addDays(day, 12 * 7 - 1),
  };
}

/** F-05: a coach plans a training (once or weekly), a match or a tournament. The team is asked at once. */
export default function NewEventScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const me = useMe();
  const create = useCreateEvent();
  const createSeries = useCreateSeries();
  const [draft, setDraft] = useState<EventDraft>(emptyDraft);
  const [tried, setTried] = useState(false);

  if (!me.data) return <LoadingView />;
  if (me.data.role !== 'coach' && me.data.role !== 'assistantCoach') return <NoAccessView onBack={() => router.back()} />;

  const pending = create.isPending || createSeries.isPending;
  const save = () => {
    setTried(true);
    if (Object.keys(checkEventForm(draft)).length > 0) return;
    const start = parseTime(draft.start) as number;
    const end = parseTime(draft.end) as number;
    const title = draft.type === 'training' ? null : draft.title.trim();
    const done = { onSuccess: () => router.back() };
    if (draft.repeat && draft.type === 'training') {
      createSeries.mutate(
        {
          type: draft.type,
          title,
          weekdays: draft.weekdays,
          startTime: formatClock(start),
          durationMinutes: end - start,
          place: draft.place.trim(),
          startsOn: draft.day,
          endsOn: draft.until,
        },
        done,
      );
    } else {
      create.mutate(
        {
          type: draft.type,
          title,
          startsAt: atLocal(draft.day, start),
          endsAt: atLocal(draft.day, end),
          place: draft.place.trim(),
          venue: draft.type === 'match' ? draft.venue : null,
          note: draft.note.trim() || null,
        },
        done,
      );
    }
  };

  return (
    <Screen
      footer={
        <View style={styles.footer}>
          {create.isError || createSeries.isError ? <Text variant="bodyStrong">{t('common.actionFailed')}</Text> : null}
          <Button label={t('eventForm.create')} onPress={save} disabled={pending} />
        </View>
      }>
      <TopBar title={team.name} onBack={() => router.back()} />
      <View style={styles.body}>
        <Text variant="displayTitle" accessibilityRole="header">
          {t('eventForm.newTitle')}
        </Text>
        <EventForm draft={draft} onChange={setDraft} showErrors={tried} allowRepeat />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[32], gap: space[24] },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], paddingBottom: space[32], gap: space[8] },
});
