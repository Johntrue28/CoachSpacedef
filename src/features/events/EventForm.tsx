import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { CheckRow } from '@/components/ui/CheckRow';
import { ChoiceRow } from '@/components/ui/ChoiceRow';
import { MonthView } from '@/components/ui/MonthView';
import { Segmented } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { TextField } from '@/components/ui/TextField';
import { WeekdayPicker } from '@/components/ui/WeekdayPicker';
import type { EventType, Venue } from '@/data';
import { addDays, checkEventForm, type EventFormValues } from '@/domain/events';
import { formatDay, formatMonth, weekdayNames } from '@/domain/format';
import { dateLocale, useLanguage } from '@/i18n';
import { space } from '@/theme/tokens';

export interface EventDraft extends EventFormValues {
  venue: Venue | null;
  note: string;
  /** How long a repeat lasts, in weeks. */
  weeks: number;
}

export const repeatWeeks = [4, 8, 12, 26];

interface EventFormProps {
  draft: EventDraft;
  onChange: (draft: EventDraft) => void;
  /** Show the errors (after a first attempt to save). */
  showErrors: boolean;
  /** Repeating is offered when creating, not when editing one event. */
  allowRepeat: boolean;
  /** When editing "this and the following", only time, length and place can change. */
  onlyTimeAndPlace?: boolean;
}

/** F-05: the fields of an event. Validation rules are in src/domain/events.ts. */
export function EventForm({ draft, onChange, showErrors, allowRepeat, onlyTimeAndPlace = false }: EventFormProps) {
  const { t } = useTranslation();
  const locale = dateLocale[useLanguage()];
  const [shown, setShown] = useState(() => ({ year: Number(draft.day.slice(0, 4)), month: Number(draft.day.slice(5, 7)) - 1 }));
  const errors = showErrors ? checkEventForm(draft) : {};
  const set = (changes: Partial<EventDraft>) => onChange({ ...draft, ...changes });
  const setWeeks = (weeks: number, day = draft.day) => set({ weeks, day, until: addDays(day, weeks * 7 - 1) });

  return (
    <View style={styles.root}>
      {!onlyTimeAndPlace ? (
        <>
          <View style={styles.group}>
            <Text variant="label" color="muted">
              {t('eventForm.type')}
            </Text>
            <Segmented<EventType>
              label={t('eventForm.type')}
              value={draft.type}
              onChange={(type) => set({ type, repeat: type === 'training' ? draft.repeat : false })}
              options={(['training', 'match', 'tournament'] as const).map((value) => ({ value, label: t(`eventType.${value}`) }))}
            />
          </View>
          {draft.type !== 'training' ? (
            <TextField
              label={draft.type === 'match' ? t('eventForm.opponent') : t('eventForm.tournamentName')}
              value={draft.title}
              onChangeText={(title) => set({ title })}
              maxLength={80}
              autoCapitalize="words"
              error={errors.title ? t(`eventForm.errors.${errors.title}`) : undefined}
            />
          ) : null}
          <View style={styles.group}>
            <Text variant="label" color="muted">
              {`${t('eventForm.day')} · ${formatDay(`${draft.day}T12:00:00`, locale)}`}
            </Text>
            <MonthView
              year={shown.year}
              month={shown.month}
              title={formatMonth(new Date(shown.year, shown.month, 15).toISOString(), locale)}
              weekdayNames={weekdayNames(locale)}
              previousLabel={t('eventForm.previousMonth')}
              nextLabel={t('eventForm.nextMonth')}
              onMonthChange={(year, month) => setShown({ year, month })}
              selected={draft.day}
              onSelect={(day) => (draft.repeat ? setWeeks(draft.weeks, day) : set({ day }))}
              dayLabel={(day) => formatDay(`${day}T12:00:00`, locale)}
            />
          </View>
        </>
      ) : null}
      <View style={styles.times}>
        <View style={styles.time}>
          <TextField
            label={t('eventForm.start')}
            value={draft.start}
            onChangeText={(start) => set({ start })}
            placeholder="18:00"
            maxLength={5}
            keyboardType="numbers-and-punctuation"
            error={errors.start ? t(`eventForm.errors.${errors.start}`) : undefined}
          />
        </View>
        <View style={styles.time}>
          <TextField
            label={t('eventForm.end')}
            value={draft.end}
            onChangeText={(end) => set({ end })}
            placeholder="19:30"
            maxLength={5}
            keyboardType="numbers-and-punctuation"
            error={errors.end ? t(`eventForm.errors.${errors.end}`) : undefined}
          />
        </View>
      </View>
      <TextField label={t('eventForm.place')} value={draft.place} onChangeText={(place) => set({ place })} maxLength={120} />
      {!onlyTimeAndPlace && draft.type === 'match' ? (
        <View style={styles.group}>
          <Text variant="label" color="muted">
            {t('eventForm.venue')}
          </Text>
          <Segmented<Venue>
            label={t('eventForm.venue')}
            value={draft.venue ?? 'home'}
            onChange={(venue) => set({ venue })}
            options={[
              { value: 'home', label: t('event.home') },
              { value: 'away', label: t('event.away') },
            ]}
          />
        </View>
      ) : null}
      {allowRepeat && draft.type === 'training' ? (
        <View style={styles.group}>
          <CheckRow label={t('eventForm.repeat')} checked={draft.repeat} onChange={(repeat) => set({ repeat, until: addDays(draft.day, draft.weeks * 7 - 1) })} />
          {draft.repeat ? (
            <>
              <Text variant="label" color="muted">
                {t('eventForm.weekdays')}
              </Text>
              <WeekdayPicker label={t('eventForm.weekdays')} names={weekdayNames(locale)} value={draft.weekdays} onChange={(weekdays) => set({ weekdays })} />
              {errors.weekdays ? <Text variant="bodyStrong">{t(`eventForm.errors.${errors.weekdays}`)}</Text> : null}
              <View role="radiogroup" accessibilityLabel={t('eventForm.until')} style={styles.group}>
                <Text variant="label" color="muted">
                  {t('eventForm.until')}
                </Text>
                {repeatWeeks.map((weeks) => (
                  <ChoiceRow key={weeks} label={t('eventForm.weeks', { count: weeks })} selected={draft.weeks === weeks} onPress={() => setWeeks(weeks)} />
                ))}
              </View>
              {errors.until ? <Text variant="bodyStrong">{t(`eventForm.errors.${errors.until}`)}</Text> : null}
            </>
          ) : null}
        </View>
      ) : null}
      {!onlyTimeAndPlace ? (
        <TextField label={t('eventForm.note')} value={draft.note} onChangeText={(note) => set({ note })} maxLength={500} multiline />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[24] },
  group: { gap: space[8] },
  times: { flexDirection: 'row', gap: space[12] },
  time: { flex: 1 },
});
