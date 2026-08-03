import { useLocalSearchParams, router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';

import { supabase } from '@/lib/supabase';
import { getPendingInvitationToken } from '@/lib/invitation';
import { getCurrentProfileName } from '@/lib/profile';
import { Pressable, Text, TextInput, View, SafeAreaView } from '@/tw';

export default function VerifyScreen(): React.ReactNode {
  const { email } = useLocalSearchParams<{ email: string }>();
  const [token, setToken] = useState('');

  async function verify(): Promise<void> {
    if (!supabase || !email) return;
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    if (error) return Alert.alert('That code did not work', error.message);
    const [profileName, invitationToken] = await Promise.all([getCurrentProfileName(), getPendingInvitationToken()]);
    router.replace(profileName ? (invitationToken ? { pathname: '/invite', params: { token: invitationToken } } : '/(tabs)') : '/(auth)/profile');
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}>
      <View className="flex-1 gap-8 px-6 py-10"><View className="gap-3"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Check your inbox.</Text><Text className="text-base text-ink-muted">Enter the 8-digit code sent to {email}, or open the secure sign-in link.</Text></View><TextInput autoFocus className="rounded-3xl border border-rule bg-paper-raised px-4 py-4 text-center text-2xl font-bold tracking-[7px] text-ink" keyboardType="number-pad" maxLength={8} onChangeText={setToken} value={token} /><Pressable className="items-center rounded-[22px] bg-lime px-5 py-4 disabled:opacity-40" disabled={token.length !== 8} onPress={verify}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Verify code</Text></Pressable></View>
    </SafeAreaView>
  );
}
