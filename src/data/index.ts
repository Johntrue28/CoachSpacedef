import { demoRepository } from './demo/demoRepository';
import type { Repository } from './repository';
import { supabaseRepository } from './supabase/supabaseRepository';

/**
 * The one place that decides where data comes from, from EXPO_PUBLIC_DATA_SOURCE:
 * - "demo" (default): invented example data in memory, for previews and interface tests;
 * - "supabase": the real backend.
 */
function pickRepository(): Repository {
  const source = process.env.EXPO_PUBLIC_DATA_SOURCE ?? 'demo';
  if (source === 'demo') return demoRepository;
  if (source === 'supabase') return supabaseRepository;
  throw new Error(`Unknown data source "${source}". Use "demo" or "supabase".`);
}

export const repository: Repository = pickRepository();

export type { Repository } from './repository';
export * from './types';
