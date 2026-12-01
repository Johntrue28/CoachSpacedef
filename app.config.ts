import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * app.json plus what differs per build. GOOGLE_SERVICES_JSON is a file variable kept in the Expo project's
 * environment variables (never in Git); Android needs it to receive push notifications.
 */
export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  android: {
    ...config.android,
    ...(process.env.GOOGLE_SERVICES_JSON ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON } : {}),
  },
});
