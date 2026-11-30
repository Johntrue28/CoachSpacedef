import { useRouter } from 'expo-router';
import { MapPinIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AnswerStats } from '@/components/ui/AnswerStats';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { EventRow } from '@/components/ui/EventRow';
import { MenuRow } from '@/components/ui/MenuRow';
import { Screen, ScreenHeader } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { Tag } from '@/components/ui/Tag';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { peopleIAnswerFor } from '@/domain/availability';
import { answersOpen, nextEvent, recentlyReminded, stillShown } from '@/domain/events';
import { formatDay, formatDayNumber, formatTime, formatWeekday } from '@/domain/format';
import { Bell } from '@/features/notifications/Bell';
import { PushPrompt } from '@/features/notifications/PushPrompt';
import { AnswerControl } from '@/features/events/AnswerControl';
import { useEventText } from '@/features/events/eventText';
import { useLastReminder, useRemindUnanswered, useSchedule } from '@/features/events/hooks';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { useJoinRequests } from '@/features/team/hooks';
import { useNow } from '@/hooks/useNow';
import { color, space } from '@/theme/tokens';

/**
 * F-13: open the app and know what is next and what needs you. Coaches see the totals and the reminder;
 * players and guardians answer "are you coming?" right here.
 */
export default function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const now = useNow();
  const text = useEventText();
  const { team } = useCurrentTeam();
  const schedule = useSchedule();
  const isCoach = schedule.data?.me.role === 'coach' || schedule.data?.me.role === 'assistantCoach';
  const requests = useJoinRequests(isCoach);
  const next = schedule.data ? nextEvent(schedule.data.upcoming.map((item) => item.event), now) : undefined;
  const reminder = useLastReminder(isCoach ? next?.id : undefined);
  const remind = useRemindUnanswered();

  if (schedule.isError) return <ErrorView onRetry={() => schedule.refetch()} />;
  if (!schedule.data) return <LoadingView />;

  const { me, members, upcoming } = schedule.data;
  const mine = peopleIAnswerFor(me, members);
  const open = (id: string) => router.push({ pathname: '/event/[id]', params: { id } });
  const nextItem = upcoming.find((item) => item.event.id === next?.id);
  const rest = upcoming.filter((item) => item.event.id !== next?.id && stillShown(item.event, now)).slice(0, 3);
  const pendingRequests = requests.data?.length ?? 0;
  const unanswered = upcoming.filter(
    (item) => answersOpen(item.event, now) && mine.some(({ member }) => !item.answers.some((answer) => answer.memberId === member.id)),
  ).length;

  const ownAnswerText = (answers: { memberId: string; status: string }[]) => {
    const first = mine[0];
    if (!first) return undefined;
    const answer = answers.find((candidate) => candidate.memberId === first.member.id);
    return answer ? t(answer.status === 'in' ? 'home.youAreIn' : 'home.youAreOut') : t('home.answerNeeded');
  };

  const header = (
    <ScreenHeader
      overline={`${team.name} · ${t(`role.${me.role}`)}`}
      overlineHint={t('teams.switchHint')}
      onOverlinePress={() => router.push('/team/switch')}
      title={t('home.title')}
      right={
        <View style={styles.headerRight}>
          <Bell />
          <Avatar name={me.name} tone="dark" />
        </View>
      }
    />
  );

  const needsYou =
    (isCoach && pendingRequests > 0) || (!isCoach && unanswered > 0) ? (
      <View style={styles.needs}>
        {isCoach ? (
          <MenuRow label={t('team.requests', { count: pendingRequests })} value={<Tag variant="accent" label={String(pendingRequests)} />} onPress={() => router.push('/team/requests')} />
        ) : (
          <MenuRow label={t('home.answerNeeded')} value={<Tag variant="accent" label={String(unanswered)} />} onPress={() => router.push('/calendar')} />
        )}
      </View>
    ) : null;

  if (!next || !nextItem) {
    return (
      <Screen>
        {header}
        <View style={styles.hero}>
          <Text variant="displayXl" color="inverse">
            {t('home.emptyTitle')}
          </Text>
          {isCoach ? (
            <>
              <Text color="inverseMuted">{t('home.emptyBody')}</Text>
              <Button label={t('home.addFirst')} onPress={() => router.push('/event/new')} />
            </>
          ) : (
            <Text color="inverseMuted">{t('home.nothingElse')}</Text>
          )}
        </View>
        <PushPrompt />
      {needsYou}
      </Screen>
    );
  }

  const answersAreOpen = answersOpen(next, now);

  return (
    <Screen>
      {header}
      <View style={styles.hero}>
        <View style={styles.meta}>
          <Text variant="label" color="inverseMuted" style={styles.shrink} numberOfLines={1}>
            {`${t('home.next')} · ${text.title(next)}`}
          </Text>
          <Tag variant="accent" label={text.countdown(next, now)} />
        </View>
        <Touchable
          role="button"
          ring="inverse"
          accessibilityLabel={`${text.title(next)}, ${formatDay(next.startsAt, text.locale)}, ${formatTime(next.startsAt, text.locale)}, ${next.place}`}
          onPress={() => open(next.id)}
          style={styles.when}>
          <Text variant="displayHero" color="inverse" adjustsFontSizeToFit numberOfLines={1}>
            {formatTime(next.startsAt, text.locale)}
          </Text>
          <View style={styles.place}>
            <MapPinIcon size={16} weight="bold" color={color.text.accent} />
            <Text color="inverseMuted" style={styles.shrink}>
              {[formatDay(next.startsAt, text.locale), next.place].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </Touchable>
        {isCoach ? (
          <>
            <AnswerStats summary={nextItem.summary} />
            {nextItem.summary.none === 0 ? (
              <Text variant="bodyStrong" color="inverse">
                {t('home.allAnswered')}
              </Text>
            ) : recentlyReminded(reminder.data, now) && reminder.data ? (
              <Text variant="bodyStrong" color="inverse" accessibilityLiveRegion="polite">
                {`${t('home.reminded')} · ${formatTime(reminder.data, text.locale)}`}
              </Text>
            ) : answersAreOpen ? (
              <View style={styles.action}>
                <Button
                  label={t('home.remind', { count: nextItem.summary.none })}
                  disabled={remind.isPending}
                  onPress={() => remind.mutate(next.id)}
                />
                {remind.isError ? (
                  <Text variant="bodyStrong" color="inverse" accessibilityLiveRegion="polite">
                    {t('common.actionFailed')}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </>
        ) : (
          mine.map(({ member, child }) => (
            <AnswerControl
              key={member.id}
              eventId={next.id}
              memberId={member.id}
              childName={child ? member.name : undefined}
              answer={nextItem.answers.find((answer) => answer.memberId === member.id)?.status}
              open={answersAreOpen}
            />
          ))
        )}
      </View>
      {needsYou}
      <Section label={t('home.thisWeek')}>
        {rest.length === 0 ? (
          <Text color="muted" style={styles.empty}>
            {t('home.nothingElse')}
          </Text>
        ) : (
          rest.map(({ event, summary, answers }) => (
            <EventRow
              key={event.id}
              weekday={formatWeekday(event.startsAt, text.locale)}
              day={formatDayNumber(event.startsAt)}
              title={text.title(event)}
              tag={text.tag(event)}
              cancelledLabel={event.status === 'cancelled' ? t('event.cancelled') : undefined}
              meta={isCoach ? text.meta(event, summary) : [text.meta(event, summary).split(' · ').slice(0, 2).join(' · '), ownAnswerText(answers)].filter(Boolean).join(' · ')}
              onPress={() => open(event.id)}
            />
          ))
        )}
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: space[4] },
  hero: { backgroundColor: color.bg.inverse, padding: space[20], gap: space[20] },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[12] },
  shrink: { flexShrink: 1 },
  when: { gap: space[8] },
  place: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  empty: { paddingVertical: space[16] },
  action: { gap: space[8] },
  needs: { paddingHorizontal: space[20] },
});
