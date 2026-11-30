import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { Divider } from '@/components/ui/Divider';
import { Screen } from '@/components/ui/Screen';
import { ErrorView, LoadingView, NoAccessView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { TopBar } from '@/components/ui/TopBar';
import type { TeamEvent } from '@/data';
import { addDays, atLocal, checkEventForm, dayKey, formatClock, isoWeekday, parseTime } from '@/domain/events';
import { EventForm, type EventDraft } from '@/features/events/EventForm';
import { useCancelFollowing, useEventDetail, useRemoveEvent, useSetCancelled, useUpdateEvent, useUpdateFollowing } from '@/features/events/hooks';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useNow } from '@/hooks/useNow';
import { space } from '@/theme/tokens';

function toDraft(event: TeamEvent): EventDraft {
  const start = new Date(event.startsAt);
  const end = new Date(event.endsAt);
  const day = dayKey(start);
  return {
    type: event.type,
    title: event.title ?? '',
    day,
    start: formatClock(start.getHours() * 60 + start.getMinutes()),
    end: formatClock(end.getHours() * 60 + end.getMinutes()),
    place: event.place,
    venue: event.venue ?? 'home',
    note: event.note ?? '',
    repeat: false,
    weekdays: [isoWeekday(day)],
    weeks: 12,
    until: addDays(day, 83),
  };
}

/** F-05: a coach changes, cancels, restores or deletes an event; for a series, this one or this and the following. */
export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const detail = useEventDetail(id);

  if (detail.isError) return <ErrorView onRetry={() => detail.refetch()} />;
  if (!detail.data) return <LoadingView />;
  const { event, me } = detail.data;
  const isCoach = me?.role === 'coach' || me?.role === 'assistantCoach';
  if (!event || !isCoach) return <NoAccessView onBack={() => router.back()} />;
  return <Editor event={event} answered={detail.data.answers.length > 0} />;
}

function Editor({ event, answered }: { event: TeamEvent; answered: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { team } = useCurrentTeam();
  const update = useUpdateEvent();
  const updateFollowing = useUpdateFollowing();
  const setCancelled = useSetCancelled();
  const cancelFollowing = useCancelFollowing();
  const remove = useRemoveEvent();
  const [draft, setDraft] = useState<EventDraft>(() => toDraft(event));
  const [scope, setScope] = useState<'this' | 'following'>('this');
  const [tried, setTried] = useState(false);
  const [confirming, setConfirming] = useState<'cancel' | 'cancelFollowing' | 'remove' | null>(null);
  const now = useNow();
  const started = new Date(event.startsAt).getTime() <= now.getTime();
  const failed = update.isError || updateFollowing.isError || setCancelled.isError || cancelFollowing.isError || remove.isError;
  const pending = update.isPending || updateFollowing.isPending || setCancelled.isPending || cancelFollowing.isPending || remove.isPending;
  const back = () => router.back();

  const save = () => {
    setTried(true);
    if (Object.keys(checkEventForm({ ...draft, repeat: false })).length > 0) return;
    const start = parseTime(draft.start) as number;
    const end = parseTime(draft.end) as number;
    if (scope === 'following' && event.seriesId) {
      updateFollowing.mutate({ eventId: event.id, startTime: formatClock(start), durationMinutes: end - start, place: draft.place.trim() }, { onSuccess: back });
      return;
    }
    update.mutate(
      {
        eventId: event.id,
        changes: {
          type: draft.type,
          title: draft.type === 'training' ? null : draft.title.trim(),
          startsAt: atLocal(draft.day, start),
          endsAt: atLocal(draft.day, end),
          place: draft.place.trim(),
          venue: draft.type === 'match' ? draft.venue : null,
          note: draft.note.trim() || null,
        },
      },
      { onSuccess: back },
    );
  };

  return (
    <Screen
      footer={
        event.status === 'scheduled' ? (
          <View style={styles.footer}>
            <Button label={t('eventForm.save')} onPress={save} disabled={pending} />
          </View>
        ) : undefined
      }>
      <TopBar title={team.name} onBack={back} />
      <View style={styles.body}>
        <Text variant="displayTitle" accessibilityRole="header">
          {t('eventForm.editTitle')}
        </Text>
        {failed ? (
          <Text variant="bodyStrong" accessibilityLiveRegion="polite">
            {t('common.actionFailed')}
          </Text>
        ) : null}
        {event.status === 'scheduled' ? (
          <>
            {event.seriesId ? (
              <View role="radiogroup" accessibilityLabel={t('eventForm.applyTo')} style={styles.group}>
                <Text variant="label" color="muted">
                  {t('eventForm.applyTo')}
                </Text>
                <ChoiceRow label={t('eventForm.thisEvent')} selected={scope === 'this'} onPress={() => setScope('this')} />
                <ChoiceRow
                  label={t('eventForm.following')}
                  detail={t('eventForm.followingHint')}
                  selected={scope === 'following'}
                  onPress={() => setScope('following')}
                />
              </View>
            ) : null}
            <EventForm draft={draft} onChange={setDraft} showErrors={tried} allowRepeat={false} onlyTimeAndPlace={scope === 'following'} />
            <Divider />
            {confirming === 'cancel' || confirming === 'cancelFollowing' ? (
              <View style={styles.group}>
                <Text variant="bodyStrong">{t('eventForm.cancelConfirm')}</Text>
                <Button
                  label={t('eventForm.confirmCancel')}
                  disabled={pending}
                  onPress={() =>
                    confirming === 'cancel'
                      ? setCancelled.mutate({ eventId: event.id, cancelled: true }, { onSuccess: back })
                      : cancelFollowing.mutate(event.id, { onSuccess: back })
                  }
                />
                <Button variant="secondary" label={t('common.cancel')} onPress={() => setConfirming(null)} />
              </View>
            ) : (
              <View style={styles.group}>
                <Button variant="secondary" label={t('eventForm.cancel')} onPress={() => setConfirming('cancel')} />
                {event.seriesId ? (
                  <Button variant="secondary" label={t('eventForm.cancelFollowing')} onPress={() => setConfirming('cancelFollowing')} />
                ) : null}
              </View>
            )}
          </>
        ) : (
          <View style={styles.group}>
            <Text variant="bodyStrong">{t('event.cancelledBody')}</Text>
            {!started ? (
              <Button
                variant="secondary"
                label={t('eventForm.restore')}
                disabled={pending}
                onPress={() => setCancelled.mutate({ eventId: event.id, cancelled: false }, { onSuccess: back })}
              />
            ) : null}
          </View>
        )}
        {!answered ? (
          confirming === 'remove' ? (
            <View style={styles.group}>
              <Text variant="bodyStrong">{t('eventForm.removeHint')}</Text>
              <Button
                label={t('eventForm.confirmRemove')}
                disabled={pending}
                onPress={() => remove.mutate(event.id, { onSuccess: () => router.dismissTo('/calendar') })}
              />
              <Button variant="secondary" label={t('common.cancel')} onPress={() => setConfirming(null)} />
            </View>
          ) : (
            <View style={styles.group}>
              <Text color="muted">{t('eventForm.removeHint')}</Text>
              <Button variant="secondary" label={t('eventForm.remove')} onPress={() => setConfirming('remove')} />
            </View>
          )
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[32], gap: space[24] },
  group: { gap: space[8] },
  footer: { paddingHorizontal: space[20], paddingTop: space[12], paddingBottom: space[32], gap: space[8] },
});
