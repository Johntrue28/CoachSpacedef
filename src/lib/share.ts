import { Platform, Share } from 'react-native';

/** The address invitation links point to: the web app's own address, or EXPO_PUBLIC_APP_URL on phones. */
export function appUrl(): string {
  if (Platform.OS === 'web' && typeof window !== 'undefined') return window.location.origin;
  return process.env.EXPO_PUBLIC_APP_URL ?? '';
}

/**
 * Shares a link with the system share sheet. On the web, where sharing is often missing, the link is copied
 * instead. Returns what happened so the screen can say so; on 'failed' it shows the link itself.
 */
export async function shareLink(message: string, url: string): Promise<'shared' | 'copied' | 'dismissed' | 'failed'> {
  if (Platform.OS === 'web') {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (nav?.share) {
      try {
        await nav.share({ text: message, url });
        return 'shared';
      } catch {
        // The person closed the sheet, or sharing is blocked: fall back to copying.
      }
    }
    try {
      if (!nav?.clipboard) return 'failed';
      await nav.clipboard.writeText(url);
      return 'copied';
    } catch {
      // Copying can be refused by the browser: the screen then shows the link to copy by hand.
      return 'failed';
    }
  }
  try {
    const result = await Share.share({ message });
    return result.action === Share.dismissedAction ? 'dismissed' : 'shared';
  } catch {
    return 'failed';
  }
}
