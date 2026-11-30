import type { TFunction } from 'i18next';

import type { Member } from '@/data';
import { isPositionKey } from '@/domain/sports';

/** A stored position: a known key is translated, free text is shown as written. */
export function positionLabel(t: TFunction, position: string | undefined): string | undefined {
  if (!position) return undefined;
  return isPositionKey(position) ? t(`position.${position}`) : position;
}

/** The detail line of a player: number, position and, for coaches, who answers for them. */
export function playerDetail(t: TFunction, player: Member, forCoach: boolean): string {
  const parts = [player.number !== undefined ? `#${player.number}` : undefined, positionLabel(t, player.position)];
  if (forCoach) {
    if (player.guardians.length > 0) parts.push(t('team.guardian', { name: player.guardians.map((guardian) => guardian.name).join(', ') }));
    else if (!player.userId) parts.push(t('team.noAccount'));
  }
  return parts.filter(Boolean).join(' · ');
}
