import { supabase } from '@/lib/supabase';

export async function completeEmailLink(url: string): Promise<void> {
  if (!supabase) throw new Error('Supabase is not configured');
  const query = url.split('?')[1]?.split('#')[0] ?? '';
  const fragment = url.split('#')[1] ?? '';
  const parameters = new URLSearchParams(`${query}&${fragment}`);
  const code = parameters.get('code');

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }

  const accessToken = parameters.get('access_token');
  const refreshToken = parameters.get('refresh_token');
  if (!accessToken || !refreshToken) throw new Error('This sign-in link is missing its session details.');
  const { error } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
  if (error) throw error;
}
