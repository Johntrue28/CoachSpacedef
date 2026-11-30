import type { Sport } from '@/data/types';

/**
 * Positions offered per sport (F-04). Stored as these keys and shown translated (`position.<key>`);
 * a position that is not a key is free text and shown as written.
 */
export const positions: Record<Sport, readonly string[]> = {
  basketball: ['guard', 'forward', 'centre'],
  football: ['goalkeeper', 'defender', 'midfielder', 'forward'],
  tennis: [],
  other: [],
};

export const allPositionKeys = ['guard', 'forward', 'centre', 'goalkeeper', 'defender', 'midfielder'] as const;
export type PositionKey = (typeof allPositionKeys)[number];

export function isPositionKey(value: string): value is PositionKey {
  return (allPositionKeys as readonly string[]).includes(value);
}

/** Cleans what a coach typed for a player: trimmed name, a whole shirt number 0–999, an empty position as none. */
export function cleanPlayer(input: { name: string; number: string; position: string | null }) {
  const name = input.name.trim().replace(/\s+/g, ' ');
  const numberText = input.number.trim();
  const number = numberText === '' ? null : Number(numberText);
  const position = input.position?.trim() ? input.position.trim() : null;
  const errors: { name?: 'required' | 'tooLong'; number?: 'invalid' } = {};
  if (name.length === 0) errors.name = 'required';
  else if (name.length > 80) errors.name = 'tooLong';
  if (number !== null && (!Number.isInteger(number) || number < 0 || number > 999)) errors.number = 'invalid';
  return { value: { name, number, position }, errors, valid: Object.keys(errors).length === 0 };
}
