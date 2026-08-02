import { supabase } from '@/lib/supabase';

export async function getCurrentProfileName(): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('profiles').select('display_name').maybeSingle();
  if (error) throw error;
  return data?.display_name ?? null;
}
