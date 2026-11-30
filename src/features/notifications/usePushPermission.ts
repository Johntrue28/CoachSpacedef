import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { askForPush, pushPermission, pushSupported, type PushPermission } from '@/lib/notifications';

/** The phone's notification permission, checked again whenever the app comes back (it may change in Settings). */
export function usePushPermission() {
  // null until known, so nothing flashes on screen.
  const [permission, setPermission] = useState<PushPermission | null>(pushSupported ? null : 'unsupported');

  useEffect(() => {
    if (!pushSupported) return;
    const check = () => pushPermission().then(setPermission).catch(() => undefined);
    check();
    const subscription = AppState.addEventListener('change', (state) => state === 'active' && check());
    return () => subscription.remove();
  }, []);

  const ask = async () => setPermission(await askForPush().catch(() => 'undetermined' as const));
  return { permission, ask };
}
