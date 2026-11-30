import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { restoreLanguage } from '@/i18n';
import { ErrorView, LoadingView } from '@/components/ui/StateView';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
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
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootStack />
      </AuthProvider>
    </QueryClientProvider>
  );
}

/** Shows only the screens of the person's current stage (sign in, name, first team, the app). */
function RootStack() {
  const { stage, retry } = useAuth();

  if (stage === 'loading') return <LoadingView />;
  if (stage === 'error') return <ErrorView onRetry={retry} />;

  return (
    <>
      <StatusBar style={stage === 'ready' || stage === 'needsName' || stage === 'needsTeam' ? 'dark' : 'light'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg.default } }}>
        <Stack.Protected guard={stage === 'ready'}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="event/[id]" />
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
      </Stack>
    </>
  );
}
