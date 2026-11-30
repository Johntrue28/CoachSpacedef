import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, useRouter, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { restoreLanguage } from '@/i18n';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { readPendingInvite } from '@/features/join/hooks';
import { PushRouting } from '@/features/notifications/PushRouting';
import { CurrentTeamProvider } from '@/features/team/CurrentTeam';
import { pushSupported } from '@/lib/notifications';
import { queryClient } from '@/lib/queryClient';
import { fonts } from '@/theme/fonts';
import { color } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync();

/** Shown instead of the app when a screen throws: the error state with a way to try again. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <ErrorView onRetry={retry} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts(fonts);
  const [languageReady, setLanguageReady] = useState(false);

  useEffect(() => {
    restoreLanguage().finally(() => setLanguageReady(true));
  }, []);

  useEffect(() => {
    if ((loaded || error) && languageReady) SplashScreen.hideAsync();
  }, [loaded, error, languageReady]);

  // Wait for the fonts and the saved language. If the fonts fail, show the app with system fonts.
  if ((!loaded && !error) || !languageReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootStack />
        </AuthProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}

/** Shows only the screens of the person's current stage (sign in, name, first team, the app). */
function RootStack() {
  const { stage, retry } = useAuth();
  const router = useRouter();

  // An invitation opened before signing in: go back to it once the person is in.
  useEffect(() => {
    if (stage !== 'needsTeam' && stage !== 'ready' && stage !== 'waiting') return;
    readPendingInvite().then((token) => {
      if (token) router.push({ pathname: '/join/[token]', params: { token } });
    });
  }, [stage, router]);

  if (stage === 'loading') return <LoadingView />;
  if (stage === 'error') return <ErrorView onRetry={retry} />;

  return (
    <CurrentTeamProvider>
      <StatusBar style={stage === 'signedOut' ? 'light' : 'dark'} />
      {pushSupported && stage === 'ready' ? <PushRouting /> : null}
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg.default } }}>
        <Stack.Protected guard={stage === 'ready'}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="event/[id]/index" />
          <Stack.Screen name="event/[id]/edit" />
          <Stack.Screen name="event/new" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="team/switch" options={{ presentation: 'modal' }} />
          <Stack.Screen name="team/new" />
          <Stack.Screen name="team/settings" />
          <Stack.Screen name="team/requests" />
          <Stack.Screen name="team/player/new" />
          <Stack.Screen name="team/player/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={stage === 'signedOut'}>
          <Stack.Screen name="(auth)/sign-in" />
          <Stack.Screen name="(auth)/code" />
        </Stack.Protected>
        <Stack.Protected guard={stage === 'needsName'}>
          <Stack.Screen name="(auth)/name" />
        </Stack.Protected>
        <Stack.Protected guard={stage === 'needsTeam'}>
          <Stack.Screen name="start" />
        </Stack.Protected>
        <Stack.Protected guard={stage === 'waiting'}>
          <Stack.Screen name="waiting" />
        </Stack.Protected>
        {/* Invitation links work at every stage: before signing in they show the team and lead to sign-in. */}
        <Stack.Screen name="join/index" />
        <Stack.Screen name="join/[token]" />
      </Stack>
    </CurrentTeamProvider>
  );
}
