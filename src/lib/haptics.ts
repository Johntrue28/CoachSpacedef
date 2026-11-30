import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** A short tick that confirms an action without reading (DESIGN.md §4). Phones only; nothing on the web. */
export function confirmTick(): void {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

export function errorTick(): void {
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
}
