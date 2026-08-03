import { useState } from 'react';
import { Alert } from 'react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { Pressable, Text, TextInput, View, SafeAreaView } from '@/tw';

export default function EmailScreen(): React.ReactNode {
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function sendCode(): Promise<void> {
    if (!supabase) return;
    setIsSending(true);
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true, emailRedirectTo: Linking.createURL('auth/callback') } });
    setIsSending(false);
    if (error) return Alert.alert('Could not send code', error.message);
    router.push({ pathname: '/(auth)/verify', params: { email } });
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}>
      <View className="flex-1 gap-8 px-6 py-10">
        <View className="gap-3"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Your email.</Text><Text className="text-base text-ink-muted">No password. We will send a short code or a secure sign-in link.</Text></View>
        <TextInput autoCapitalize="none" autoComplete="email" className="rounded-2xl border border-rule bg-paper-raised px-4 py-4 text-lg text-ink" keyboardType="email-address" onChangeText={setEmail} placeholder="you@example.com" placeholderTextColor="#706D65" value={email} />
        <Pressable className="items-center rounded-[22px] bg-lime px-5 py-4 disabled:opacity-40" disabled={!email.includes('@') || isSending} onPress={sendCode}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{isSending ? 'Sending...' : 'Send code'}</Text></Pressable>
      </View>
    </SafeAreaView>
  );
}
