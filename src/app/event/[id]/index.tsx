import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MapPinIcon, PencilSimpleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AnswerBadge } from '@/components/ui/AnswerBadge';
import { AnswerStats } from '@/components/ui/AnswerStats';
import { Button } from '@/components/ui/Button';
import { PersonRow } from '@/components/ui/PersonRow';
import { Screen } from '@/components/ui/Screen';
import { Section } from '@/components/ui/Section';
import { Segmented } from '@/components/ui/Segmented';
import { ErrorView, LoadingView, NoAccessView } from '@/components/ui/StateView';
import { Tag } from '@/components/ui/Tag';
import { Text } from '@/components/ui/Text';
import { TopBar } from '@/components/ui/TopBar';
import type { Member } from '@/data';
import { availabilityOf, peopleIAnswerFor, playersOf, type Availability } from '@/domain/availability';
import { answersOpen, recentlyReminded } from '@/domain/events';
import { formatDay, formatTime } from '@/domain/format';
import { AnswerControl } from '@/features/events/AnswerControl';
import { useEventText } from '@/features/events/eventText';
import { useEventDetail, useRemindUnanswered, useSetAnswer } from '@/features/events/hooks';
import { useCurrentTeam } from '@/features/team/CurrentTeam';
import { playerDetail } from '@/features/team/labels';
import { useNow } from '@/hooks/useNow';
import { color, space } from '@/theme/tokens';

/** F-05, F-06: one event for every role — when and where, your answer, who is coming. */
export default function EventScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const router = useRouter();
  const now = useNow();
  const text = useEventText();
  const { teams } = useCurrentTeam();
  const query = useEventDetail(id);
  const remind = useRemindUnanswered();
  const setAnswer = useSetAnswer();
  const [editing, setEditing] = useState<string | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (query.isError) return <ErrorView onRetry={() => query.refetch()} />;
  if (!query.data) return <LoadingView />;

  const { event, me, members, answers, lastReminder, summary } = query.data;
  if (!event || !me) return <NoAccessView onBack={back} />;

  const isCoach = me.role === 'coach' || me.role === 'assistantCoach';
  const open = answersOpen(event, now);
  const cancelled = event.status === 'cancelled';
  const reminded = recentlyReminded(lastReminder, now);
  const players = playersOf(members);
  const mine = peopleIAnswerFor(me, members);
  const group = (answer: Availability) => players.filter((player) => availabilityOf(player, answers) === answer);
  // playerDetail already says "no account yet" to coaches for a player nobody can answer for (F-07).
  const detail = (player: Member) => playerDetail(t, player, isCoach);

  const footer =
    isCoach && open && summary.none > 0 && !reminded ? (
      <View style={styles.footer}>
        <Button label={t('home.remind', { count: summary.none })} disabled={remind.isPending} onPress={() => remind.mutate(event.id)} />
        {remind.isError ? (
          <Text variant="bodyStrong" accessibilityLiveRegion="polite">
            {t('common.actionFailed')}
          </Text>
        ) : null}
      </View>
    ) : undefined;

  return (
    <Screen footer={footer}>
      <StatusBar style="light" />
      <TopBar
        tone="dark"
        title={teams.find((team) => team.id === event.teamId)?.name ?? ''}
        onBack={back}
        action={isCoach ? { label: t('event.edit'), icon: PencilSimpleIcon, onPress: () => router.push({ pathname: '/event/[id]/edit', params: { id: event.id } }) } : undefined}
      />
      <View style={styles.hero}>
        <View style={styles.meta}>
          {cancelled ? <Tag variant="outline" label={t('event.cancelled')} /> : <Tag variant="accent" label={text.countdown(event, now)} />}
          <Text variant="label" color="inverseMuted">
            {t(`eventType.${event.type}`)}
          </Text>
        </View>
        <View style={styles.when}>
          {event.title ? (
            <Text variant="displayHeading" color="inverse" accessibilityRole="header">
              {event.title}
            </Text>
          ) : null}
          <Text variant="displayHeading" color="inverseMuted">
            {formatDay(event.startsAt, text.locale)}
          </Text>
          <Text
            variant="displayXl"
            color="inverse"
            adjustsFontSizeToFit
            numberOfLines={1}
            style={cancelled ? styles.struck : undefined}>
            {`${formatTime(event.startsAt, text.locale)}–${formatTime(event.endsAt, text.locale)}`}
          </Text>
          {event.place ? (
            <View style={styles.place}>
              <MapPinIcon size={16} weight="bold" color={color.text.accent} />
              <Text color="inverseMuted" style={styles.shrink}>
                {[event.place, event.venue ? t(`event.${event.venue}`) : undefined].filter(Boolean).join(' · ')}
              </Text>
            </View>
          ) : null}
          {event.note ? <Text color="inverse">{event.note}</Text> : null}
        </View>
        {cancelled ? (
          <Text variant="bodyStrong" color="inverse">
            {t('event.cancelledBody')}
          </Text>
        ) : (
          <AnswerStats summary={summary} />
        )}
        {isCoach && reminded && lastReminder ? (
          <Text variant="bodyStrong" color="inverse" accessibilityLiveRegion="polite">
            {`${t('home.reminded')} · ${formatTime(lastReminder, text.locale)}`}
          </Text>
        ) : null}
      </View>
      {!cancelled && mine.length > 0 ? (
        <View style={styles.yours}>
          <Text variant="label" color="inverseMuted">
            {t('event.yourAnswer')}
          </Text>
          {mine.map(({ member, child }) => (
            <AnswerControl
              key={member.id}
              eventId={event.id}
              memberId={member.id}
              childName={child ? member.name : undefined}
              answer={answers.find((answer) => answer.memberId === member.id)?.status}
              open={open}
            />
          ))}
        </View>
      ) : null}
      {!cancelled
        ? (['none', 'out', 'in'] as const).map((answer) => {
            const people = group(answer);
            if (people.length === 0) return null;
            return (
              <Section key={answer} label={`${t(`answer.${answer}`)} · ${people.length}`}>
                {people.map((player) => (
                  <View key={player.id}>
                    <PersonRow
                      name={player.name}
                      detail={detail(player)}
                      right={<AnswerBadge answer={answer} />}
                      onPress={isCoach && open ? () => setEditing(editing === player.id ? null : player.id) : undefined}
                    />
                    {editing === player.id ? (
                      <View style={styles.record}>
                        <Text variant="label" color="muted">
                          {t('event.answerFor', { name: player.name })}
                        </Text>
                        <Segmented<Availability>
                          label={t('event.answerFor', { name: player.name })}
                          value={answer}
                          onChange={(value) => {
                            setEditing(null);
                            setAnswer.mutate({ eventId: event.id, memberId: player.id, status: value === 'none' ? null : value });
                          }}
                          options={[
                            { value: 'in', label: t('answer.in') },
                            { value: 'out', label: t('answer.out') },
                            { value: 'none', label: t('event.noAnswer') },
                          ]}
                        />
                      </View>
                    ) : null}
                  </View>
                ))}
              </Section>
            );
          })
        : null}
      {setAnswer.isError ? (
        <Text variant="bodyStrong" style={styles.error} accessibilityLiveRegion="polite">
          {t('answering.failed')}
        </Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: color.bg.inverse, paddingHorizontal: space[20], paddingTop: space[8], paddingBottom: space[24], gap: space[16] },
  yours: { backgroundColor: color.bg.inverse, paddingHorizontal: space[20], paddingBottom: space[24], gap: space[12] },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  when: { gap: space[8] },
  place: { flexDirection: 'row', alignItems: 'center', gap: space[8] },
  shrink: { flexShrink: 1 },
  struck: { textDecorationLine: 'line-through' },
  record: { gap: space[8], paddingBottom: space[12] },
  error: { padding: space[20] },
  footer: {
    gap: space[8],
    paddingHorizontal: space[20],
    paddingTop: space[12],
    paddingBottom: space[32],
    borderTopWidth: 1,
    borderTopColor: color.border.default,
    backgroundColor: color.bg.default,
  },
});
