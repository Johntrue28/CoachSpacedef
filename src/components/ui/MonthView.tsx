import { CaretLeftIcon, CaretRightIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { monthGrid } from '@/domain/events';
import { color, space, touchTarget } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

interface MonthViewProps {
  year: number;
  /** 0–11. */
  month: number;
  /** "November 2026", in the interface language. */
  title: string;
  /** Short weekday names, Monday first. */
  weekdayNames: string[];
  /** Accessible names of the arrows. */
  previousLabel: string;
  nextLabel: string;
  onMonthChange: (year: number, month: number) => void;
  /** The chosen day ("YYYY-MM-DD"). */
  selected?: string;
  /** Days with something on them get a mark. */
  marked?: Set<string>;
  onSelect: (day: string) => void;
  /** Spoken name of a day, for screen readers. */
  dayLabel: (day: string) => string;
}

/** A month as a Monday-first grid: choose a day (event form) or see which days have events (calendar). */
export function MonthView({ year, month, title, weekdayNames, previousLabel, nextLabel, onMonthChange, selected, marked, onSelect, dayLabel }: MonthViewProps) {
  const weeks = monthGrid(year, month);
  const step = (delta: number) => {
    const date = new Date(year, month + delta, 1);
    onMonthChange(date.getFullYear(), date.getMonth());
  };
  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Touchable role="button" accessibilityLabel={previousLabel} onPress={() => step(-1)} style={styles.arrow}>
          <CaretLeftIcon size={20} weight="bold" color={color.text.default} />
        </Touchable>
        <Text variant="displayHeading" accessibilityRole="header">
          {title}
        </Text>
        <Touchable role="button" accessibilityLabel={nextLabel} onPress={() => step(1)} style={styles.arrow}>
          <CaretRightIcon size={20} weight="bold" color={color.text.default} />
        </Touchable>
      </View>
      <View style={styles.week} accessible={false}>
        {weekdayNames.map((name) => (
          <Text key={name} variant="labelSmall" color="muted" style={styles.weekday}>
            {name.slice(0, 2)}
          </Text>
        ))}
      </View>
      {weeks.map((week, index) => (
        <View key={index} style={styles.week}>
          {week.map((day, cell) =>
            day ? (
              <Touchable
                key={day}
                role="button"
                aria-selected={day === selected}
                accessibilityLabel={dayLabel(day)}
                onPress={() => onSelect(day)}
                style={[styles.day, day === selected && styles.selected]}>
                <Text variant="bodyStrong" color={day === selected ? 'inverse' : 'default'}>
                  {Number(day.slice(8))}
                </Text>
                <View style={[styles.mark, marked?.has(day) && (day === selected ? styles.markOnSelected : styles.markOn)]} />
              </Touchable>
            ) : (
              <View key={`empty-${cell}`} style={styles.day} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[4] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  week: { flexDirection: 'row' },
  weekday: { flex: 1, textAlign: 'center', paddingVertical: space[4] },
  day: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 2 },
  selected: { backgroundColor: color.bg.inverse },
  mark: { width: 6, height: 6 },
  markOn: { backgroundColor: color.bg.accent },
  markOnSelected: { backgroundColor: color.bg.accent },
});
