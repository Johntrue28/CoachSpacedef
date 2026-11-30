import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { restoreLanguage } from '@/i18n';
import { ErrorView } from '@/components/ui/StateView';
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
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg.default } }} />
    </QueryClientProvider>
  );
}
