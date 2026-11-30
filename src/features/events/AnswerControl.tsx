import { CheckIcon, XIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/Button';
import { SlideToAnswer } from '@/components/ui/SlideToAnswer';
import { Text } from '@/components/ui/Text';
import type { AnswerStatus } from '@/data';
import { confirmTick, errorTick } from '@/lib/haptics';
import { color, space } from '@/theme/tokens';

import { useSetAnswer } from './hooks';

interface AnswerControlProps {
  eventId: string;
  memberId: string;
  /** Set when a guardian answers for a child: the texts name the child. */
  childName?: string;
  answer: AnswerStatus | undefined;
  /** False once the event has started or was cancelled. */
  open: boolean;
}

/**
 * F-06 on a dark background: slide to answer "in", or "I can't come". Once answered, the answer as a block
 * and "Change answer". The answer shows at once and is taken back with a message if it is refused.
 */
export function AnswerControl({ eventId, memberId, childName, answer, open }: AnswerControlProps) {
  const { t } = useTranslation();
  const setAnswer = useSetAnswer();
  const [changing, setChanging] = useState(false);

  const send = (status: AnswerStatus) => {
    setChanging(false);
    setAnswer.mutate({ eventId, memberId, status }, { onSuccess: confirmTick, onError: errorTick });
  };

  const title = childName ?? t('answering.question');
  const answered = answer !== undefined && !changing;

  if (answered || !open) {
    return (
      <View style={styles.root}>
        {childName ? (
          <Text variant="label" color="inverseMuted">
            {childName}
          </Text>
        ) : null}
        {answer ? (
          <View style={[styles.block, answer === 'in' ? styles.blockIn : styles.blockOut]} accessibilityLiveRegion="polite">
            {answer === 'in' ? (
              <CheckIcon size={32} weight="bold" color={color.text.onAccent} />
            ) : (
              <XIcon size={32} weight="bold" color={color.text.inverse} />
            )}
            <Text variant="displayTitle" color={answer === 'in' ? 'onAccent' : 'inverse'} style={styles.blockText} numberOfLines={2}>
              {childName
                ? t(answer === 'in' ? 'answering.isIn' : 'answering.isOut', { name: childName.split(' ')[0] })
                : t(answer === 'in' ? 'answering.youAreIn' : 'answering.youAreOut')}
            </Text>
          </View>
        ) : null}
        {open ? (
          <Button variant="inverse" label={t('answering.change')} onPress={() => setChanging(true)} />
        ) : (
          <Text color="inverseMuted">{t('event.answersClosed')}</Text>
        )}
        {setAnswer.isError ? (
          <Text variant="bodyStrong" color="inverse" accessibilityLiveRegion="polite">
            {t('answering.failed')}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Text variant={childName ? 'title' : 'displayHeading'} color="inverse">
        {title}
      </Text>
      <SlideToAnswer label={t('answering.slide')} actionLabel={t('answering.imIn')} onComplete={() => send('in')} disabled={setAnswer.isPending} />
      <Button variant="inverse" label={t('answering.cantCome')} onPress={() => send('out')} disabled={setAnswer.isPending} />
      {setAnswer.isError ? (
        <Text variant="bodyStrong" color="inverse" accessibilityLiveRegion="polite">
          {t('answering.failed')}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: space[12] },
  block: { flexDirection: 'row', alignItems: 'center', gap: space[16], padding: space[20] },
  blockIn: { backgroundColor: color.bg.accent },
  blockOut: { backgroundColor: color.bg.inverseSubtle },
  blockText: { flexShrink: 1 },
});
