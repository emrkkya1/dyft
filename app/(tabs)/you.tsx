import { useState } from 'react';
import { Alert } from 'react-native';

import { requestAndRegisterPushToken } from '@/lib/notifications';
import { supabase } from '@/lib/supabase';
import { useAuthState } from '@/providers/auth-provider';
import { Pressable, ScrollView, Text, View, SafeAreaView } from '@/tw';

const rows = ['Edit display name', 'Notifications', 'Privacy policy', 'Terms', 'Contact support'];

export default function YouScreen(): React.ReactNode {
  const auth = useAuthState();
  const [isRegistering, setIsRegistering] = useState(false);

  async function enableNotifications(): Promise<void> {
    if (!auth.session) return Alert.alert('Demo mode', 'Connect Supabase and sign in to enable real reminders.');
    setIsRegistering(true);
    const result = await requestAndRegisterPushToken(auth.session.user.id);
    setIsRegistering(false);
    Alert.alert(result.ok ? 'Notifications enabled' : 'Could not enable notifications', result.message);
  }

  async function signOut(): Promise<void> {
    await supabase?.auth.signOut();
  }

  function deleteAccount(): void {
    Alert.alert('Delete your account?', 'This permanently removes your personal data. Shared chains continue for remaining members.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete account',
        style: 'destructive',
        onPress: async () => {
          if (!supabase) return;
          const { error } = await supabase.rpc('delete_account');
          if (error) return Alert.alert('Could not delete account', error.message);
          await supabase.auth.signOut();
        }
      }
    ]);
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top']}>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-6 px-5 py-6">
        <View className="gap-1">
          <Text className="text-3xl font-bold text-ink">You</Text>
          <Text className="text-base text-ink-muted">Keep your side of the chain tidy.</Text>
        </View>

        <View className="rounded-3xl border border-rule bg-paper-raised p-5">
          <Text className="text-xl font-semibold text-ink">Emre</Text>
          <Text className="mt-1 text-sm text-ink-muted">Your friends know who to blame.</Text>
        </View>

        <View className="overflow-hidden rounded-3xl border border-rule bg-paper-raised">
          {rows.map((row) => (
            <Pressable disabled={row !== 'Notifications'} key={row} className="border-b border-rule px-5 py-4 last:border-b-0" onPress={enableNotifications}>
              <Text className="text-base font-medium text-ink">{row === 'Notifications' && isRegistering ? 'Enabling notifications...' : row}</Text>
            </Pressable>
          ))}
        </View>

        <View className="gap-4 px-1">
          <Pressable onPress={signOut}><Text className="text-base font-medium text-ink">Sign out</Text></Pressable>
          <Pressable onPress={deleteAccount}><Text className="text-base font-medium text-break">Delete account</Text></Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
