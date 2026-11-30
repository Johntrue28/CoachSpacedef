import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { PlusIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Divider } from '@/components/ui/Divider';
import { EventRow } from '@/components/ui/EventRow';
import { MonthView } from '@/components/ui/MonthView';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { Segmented } from '@/components/ui/Segmented';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import type { TeamEvent } from '@/data';
import { peopleIAnswerFor } from '@/domain/availability';
import { dayKey, stillShown } from '@/domain/events';
import { formatDay, formatDayNumber, formatMonth, formatTime, formatWeekday, weekdayNames } from '@/domain/format';
import { useEventText } from '@/features/events/eventText';
import { useEventsBetween, useSchedule } from '@/features/events/hooks';
import type { ScheduledEvent } from '@/features/events/loadSchedule';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useNow } from '@/hooks/useNow';
import { color, space, touchTarget } from '@/theme/tokens';

type View_ = 'list' | 'month';
const viewKey = 'coachspace.calendarView';

/** F-13: every event of the team, as a list or as a month. Coaches add events from here. */
export default function CalendarScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const text = useEventText();
  const now = useNow();
  const { team } = useCurrentTeam();
  const schedule = useSchedule();
  const [view, setView] = useState<View_>('list');

  // Remember list or month on this device.
  useEffect(() => {
    AsyncStorage.getItem(viewKey)
      .then((stored) => {
        if (stored === 'list' || stored === 'month') setView(stored);
      })
      .catch(() => undefined);
  }, []);
  const choose = (next: View_) => {
    setView(next);
    AsyncStorage.setItem(viewKey, next).catch(() => undefined);
  };

  if (schedule.isError) return <ErrorView onRetry={() => schedule.refetch()} />;
  if (!schedule.data) return <LoadingView />;

  const { me, members } = schedule.data;
  const isCoach = me.role === 'coach' || me.role === 'assistantCoach';
  const mine = peopleIAnswerFor(me, members);
  const open = (id: string) => router.push({ pathname: '/event/[id]', params: { id } });

  const ownAnswer = (item: ScheduledEvent) => {
    const first = mine[0];
    if (!first) return undefined;
    const answer = item.answers.find((candidate) => candidate.memberId === first.member.id);
    return answer ? t(answer.status === 'in' ? 'home.youAreIn' : 'home.youAreOut') : t('home.answerNeeded');
  };
  const meta = (item: ScheduledEvent) =>
    isCoach
      ? text.meta(item.event, item.summary)
      : [formatTime(item.event.startsAt, text.locale), item.event.venue ? t(`event.${item.event.venue}`) : item.event.place, ownAnswer(item)]
          .filter(Boolean)
          .join(' · ');

  const months = new Map<string, ScheduledEvent[]>();
  for (const item of schedule.data.upcoming.filter((candidate) => stillShown(candidate.event, now))) {
    const month = formatMonth(item.event.startsAt, text.locale);
    months.set(month, [...(months.get(month) ?? []), item]);
  }

  return (
    <Screen>
      <ScreenHeader
        overline={team.name}
        title={t('calendar.title')}
        right={
          isCoach ? (
            <Touchable role="button" accessibilityLabel={t('calendar.add')} onPress={() => router.push('/event/new')} style={styles.add}>
              <PlusIcon size={24} weight="bold" color={color.text.inverse} />
            </Touchable>
          ) : undefined
        }
      />
      <View style={styles.switch}>
        <Segmented<View_>
          label={t('calendar.view')}
          value={view}
          onChange={choose}
          options={[
            { value: 'list', label: t('calendar.list') },
            { value: 'month', label: t('calendar.month') },
          ]}
        />
      </View>
      <Divider tone="strong" height={2} />
      {view === 'month' ? (
        <MonthCalendar now={now} onOpen={open} />
      ) : months.size === 0 ? (
        <Text color="muted" style={styles.empty}>
          {t('calendar.empty')}
        </Text>
      ) : (
        [...months].map(([month, items]) => (
          <Section key={month} label={month}>
            {items.map((item) => (
              <EventRow
                key={item.event.id}
                weekday={formatWeekday(item.event.startsAt, text.locale)}
                day={formatDayNumber(item.event.startsAt)}
                title={text.title(item.event)}
                tag={text.tag(item.event)}
                cancelledLabel={item.event.status === 'cancelled' ? t('event.cancelled') : undefined}
                meta={meta(item)}
                onPress={() => open(item.event.id)}
              />
            ))}
          </Section>
        ))
      )}
    </Screen>
  );
}

/** One month at a time: days with events are marked; the chosen day's events are listed below. */
function MonthCalendar({ now, onOpen }: { now: Date; onOpen: (id: string) => void }) {
  const { t } = useTranslation();
  const text = useEventText();
  const [shown, setShown] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(dayKey(now));
  const from = new Date(shown.year, shown.month, 1).toISOString();
  const to = new Date(shown.year, shown.month + 1, 1).toISOString();
  const events = useEventsBetween(from, to);

  const byDay = new Map<string, TeamEvent[]>();
  for (const event of events.data ?? []) {
    const day = dayKey(new Date(event.startsAt));
    byDay.set(day, [...(byDay.get(day) ?? []), event]);
  }
  const onDay = byDay.get(selected) ?? [];

  return (
    <>
      <View style={styles.month}>
        <MonthView
          year={shown.year}
          month={shown.month}
          title={formatMonth(new Date(shown.year, shown.month, 15).toISOString(), text.locale)}
          weekdayNames={weekdayNames(text.locale)}
          previousLabel={t('eventForm.previousMonth')}
          nextLabel={t('eventForm.nextMonth')}
          onMonthChange={(year, month) => {
            setShown({ year, month });
            setSelected(dayKey(new Date(year, month, 1)));
          }}
          selected={selected}
          marked={new Set(byDay.keys())}
          onSelect={setSelected}
          dayLabel={(day) => formatDay(`${day}T12:00:00`, text.locale)}
        />
      </View>
      {events.isError ? (
        <ErrorView onRetry={() => events.refetch()} />
      ) : (
        <Section label={formatDay(`${selected}T12:00:00`, text.locale)}>
          {onDay.length === 0 ? (
            <Text color="muted" style={styles.dayEmpty}>
              {events.data ? t('calendar.nothingOnDay') : t('common.loading')}
            </Text>
          ) : (
            onDay.map((event) => (
              <EventRow
                key={event.id}
                weekday={formatWeekday(event.startsAt, text.locale)}
                day={formatDayNumber(event.startsAt)}
                title={text.title(event)}
                tag={text.tag(event)}
                cancelledLabel={event.status === 'cancelled' ? t('event.cancelled') : undefined}
                meta={[`${formatTime(event.startsAt, text.locale)}–${formatTime(event.endsAt, text.locale)}`, event.venue ? t(`event.${event.venue}`) : event.place]
                  .filter(Boolean)
                  .join(' · ')}
                onPress={() => onOpen(event.id)}
              />
            ))
          )}
        </Section>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  add: {
    width: touchTarget,
    height: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.bg.inverse,
  },
  switch: { paddingHorizontal: space[20], paddingBottom: space[16] },
  month: { paddingHorizontal: space[20], paddingVertical: space[16] },
  empty: { padding: space[20] },
  dayEmpty: { paddingVertical: space[12] },
});
