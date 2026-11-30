import { demoRepository } from './demo/demoRepository';
import type { Repository } from './repository';

/**
 * The one place that decides where data comes from, from EXPO_PUBLIC_DATA_SOURCE:
 * - "demo" (default): invented example data in memory;
 * - "supabase": the real backend (built in phase 1; until then asking for it is an error, not a silent fallback).
 */
function pickRepository(): Repository {
  const source = process.env.EXPO_PUBLIC_DATA_SOURCE ?? 'demo';
  if (source === 'demo') return demoRepository;
  throw new Error(`Data source "${source}" is not available yet. Use "demo".`);
}

export const repository: Repository = pickRepository();

export type { Repository } from './repository';
export * from './types';
