import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';

import { refreshPushRegistration } from '@/lib/notifications';

/**
 * Phone apps only, once the person is in the app: keeps this device's push address up to date, opens the
 * screen a tapped push is about (also when the push started the app), and refreshes the bell when one arrives.
 */
export function PushRouting() {
  const router = useRouter();
  const client = useQueryClient();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    refreshPushRegistration().catch(() => undefined);
  }, []);

  useEffect(() => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url !== 'string' || response?.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
    Notifications.clearLastNotificationResponse();
    router.push(url as Href);
  }, [response, router]);

  useEffect(() => {
    const subscription = Notifications.addNotificationReceivedListener(() => {
      client.invalidateQueries({ queryKey: ['unread'] });
      client.invalidateQueries({ queryKey: ['notifications'] });
    });
    return () => subscription.remove();
  }, [client]);

  return null;
}
