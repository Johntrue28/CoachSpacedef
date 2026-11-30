import { ArrowRightIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { color, space } from '@/theme/tokens';

import { Text } from './Text';
import { Touchable } from './Touchable';

const handleSize = 64;

interface SlideToAnswerProps {
  /** "Slide — I'm in": shown in the track. */
  label: string;
  /** "I'm in": the name for screen readers and keyboards, which answer with one action. */
  actionLabel: string;
  onComplete: () => void;
  disabled?: boolean;
}

/**
 * Answering "in" is a physical gesture with a clear end (D-023): drag the orange handle to the far end.
 * A plain tap does nothing, so a pocket tap cannot answer. Screen readers get a button action ("I'm in"),
 * and on the web Enter or Space on the focused handle answers.
 */
export function SlideToAnswer({ label, actionLabel, onComplete, disabled = false }: SlideToAnswerProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const offset = useSharedValue(0);
  const travel = Math.max(trackWidth - handleSize, 0);

  const pan = usePanGesture({
    runOnJS: true,
    enabled: !disabled && travel > 0,
    onUpdate: (event) => {
      offset.value = Math.min(Math.max(event.translationX, 0), travel);
    },
    onDeactivate: () => {
      if (offset.value >= travel * 0.85) {
        offset.value = withTiming(travel, { duration: 80 });
        onComplete();
      } else {
        offset.value = withTiming(0, { duration: 180 });
      }
    },
  });

  const handleStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.value }] }));

  // On the web, the focused handle answers with Enter or Space; a mouse click does not.
  const onKeyboardPress = (event: GestureResponderEvent) => {
    const native = event.nativeEvent as unknown as { key?: string; detail?: number };
    if (Platform.OS === 'web' && (native.key !== undefined || native.detail === 0)) onComplete();
  };

  return (
    <View
      style={[styles.track, disabled && styles.disabled]}
      onLayout={(event) => setTrackWidth(event.nativeEvent.layout.width)}
      // On phones the whole control is one button for screen readers; on the web the handle is that button.
      {...(Platform.OS === 'web'
        ? {}
        : {
            accessible: true,
            accessibilityRole: 'button' as const,
            accessibilityLabel: actionLabel,
            accessibilityState: { disabled },
            accessibilityActions: [{ name: 'activate', label: actionLabel }],
            onAccessibilityAction: (event: { nativeEvent: { actionName: string } }) => {
              if (event.nativeEvent.actionName === 'activate' && !disabled) onComplete();
            },
          })}>
      <Text variant="displayButton" color="inverse" style={styles.label} numberOfLines={1}>
        {label}
      </Text>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.handleWrap, handleStyle]}>
          <Touchable role="button" aria-label={actionLabel} disabled={disabled} onPress={onKeyboardPress} ring="inverse" style={styles.handle}>
            <ArrowRightIcon size={28} weight="bold" color={color.text.onAccent} />
          </Touchable>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: handleSize, backgroundColor: color.bg.inverseSubtle, justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  label: { textAlign: 'center', paddingLeft: handleSize, paddingRight: space[16] },
  handleWrap: { position: 'absolute', left: 0, top: 0, bottom: 0, width: handleSize },
  handle: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.bg.accent },
});
