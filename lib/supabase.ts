import 'react-native-url-polyfill/auto';

import * as SecureStore from 'expo-secure-store';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && key);

const secureStorage = {
  getItem: (storageKey: string): Promise<string | null> => SecureStore.getItemAsync(storageKey),
  setItem: (storageKey: string, value: string): Promise<void> => SecureStore.setItemAsync(storageKey, value),
  removeItem: (storageKey: string): Promise<void> => SecureStore.deleteItemAsync(storageKey)
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, key as string, {
      auth: {
        storage: secureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false
      }
    })
  : null;
