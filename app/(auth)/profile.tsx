import { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';

import { supabase } from '@/lib/supabase';
import { getPendingInvitationToken } from '@/lib/invitation';
import { Pressable, Text, TextInput, View, SafeAreaView } from '@/tw';

export default function ProfileScreen(): React.ReactNode {
  const [name, setName] = useState('');

  async function completeProfile(): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.rpc('complete_profile', { p_display_name: name });
    if (error) return Alert.alert('Could not save profile', error.message);
    const invitationToken = await getPendingInvitationToken();
    router.replace(invitationToken ? { pathname: '/invite', params: { token: invitationToken } } : '/(tabs)');
  }

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}><View className="flex-1 gap-8 px-6 py-10"><View className="gap-3"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>What should friends call you?</Text><Text className="text-base text-ink-muted">Keep it recognizable. They will see it on the chain.</Text></View><TextInput autoFocus className="rounded-3xl border border-rule bg-paper-raised px-4 py-4 text-lg text-ink" maxLength={40} onChangeText={setName} placeholder="Your name" placeholderTextColor="#68736C" value={name} /><Pressable className="items-center rounded-[22px] bg-lime px-5 py-4 disabled:opacity-40" disabled={!name.trim()} onPress={completeProfile}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Continue</Text></Pressable></View></SafeAreaView>
  );
}
