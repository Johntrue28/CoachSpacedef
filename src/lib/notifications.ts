import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Linking, Platform } from 'react-native';

import { repository, type PushPlatform } from '@/data';

/**
 * Push notifications exist only in the phone apps with real data (ARCHITECTURE.md §6); the web and the example
 * data use the in-app list only.
 */
export const pushSupported =
  (Platform.OS === 'ios' || Platform.OS === 'android') && process.env.EXPO_PUBLIC_DATA_SOURCE === 'supabase';

export type PushPermission = 'granted' | 'denied' | 'undetermined' | 'unsupported';

const tokenKey = 'coachspace.pushToken';

if (pushSupported) {
  // A push that arrives while the app is open still shows as a banner.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

export async function pushPermission(): Promise<PushPermission> {
  if (!pushSupported) return 'unsupported';
  const { status } = await Notifications.getPermissionsAsync();
  return status === 'granted' ? 'granted' : status === 'denied' ? 'denied' : 'undetermined';
}

/** Stores this device's push address for the signed-in person (needs permission already granted). */
async function register(): Promise<void> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'CoachSpace',
      // The enum is re-exported in a way the import linter cannot follow; TypeScript checks it.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  await repository.notifications.savePushToken(token, Platform.OS as PushPlatform);
  await AsyncStorage.setItem(tokenKey, token);
}

/** Asks once, after the person is in a team (F-12). Returns the answer. */
export async function askForPush(): Promise<PushPermission> {
  if (!pushSupported) return 'unsupported';
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return status === 'denied' ? 'denied' : 'undetermined';
  await register();
  return 'granted';
}

/** On every start with permission: the address can change, so it is stored again. */
export async function refreshPushRegistration(): Promise<void> {
  if ((await pushPermission()) === 'granted') await register();
}

/** On sign-out: this device stops getting the person's pushes. */
export async function forgetPushRegistration(): Promise<void> {
  if (!pushSupported) return;
  const token = await AsyncStorage.getItem(tokenKey);
  if (!token) return;
  await repository.notifications.removePushToken(token).catch(() => undefined);
  await AsyncStorage.removeItem(tokenKey);
}

export function openSystemSettings(): void {
  Linking.openSettings().catch(() => undefined);
}
