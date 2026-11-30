import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { BarlowCondensed_800ExtraBold } from '@expo-google-fonts/barlow-condensed/800ExtraBold';
import { InterTight_400Regular } from '@expo-google-fonts/inter-tight/400Regular';
import { InterTight_600SemiBold } from '@expo-google-fonts/inter-tight/600SemiBold';

/**
 * The only font files bundled in the app: two families, two weights each. Each weight is imported from its
 * own path; importing the package index would pull every weight into the web bundle.
 */
export const fonts = {
  BarlowCondensed_700Bold,
  BarlowCondensed_800ExtraBold,
  InterTight_400Regular,
  InterTight_600SemiBold,
};
