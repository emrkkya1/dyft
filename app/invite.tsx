import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { setSelectedChainId } from '@/lib/chain-data';
import { clearPendingInvitationToken, setPendingInvitationToken } from '@/lib/invitation';
import { supabase } from '@/lib/supabase';
import { useAuthState } from '@/providers/auth-provider';
import { Pressable, Text, TextInput, View, SafeAreaView } from '@/tw';

export default function JoinInviteScreen(): React.ReactNode {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const auth = useAuthState();
  const queryClient = useQueryClient();
  const [goalName, setGoalName] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    if (token) setPendingInvitationToken(token);
  }, [token]);

  async function joinChain(): Promise<void> {
    if (!token || !supabase) return;
    if (!auth.session) {
      router.replace('/(auth)/welcome');
      return;
    }
    setIsJoining(true);
    const { data, error } = await supabase.rpc('join_invitation', {
      p_token: token,
      p_goal_name: goalName,
      p_goal_description: '',
      p_goal_icon: 'target',
      p_schedule_kind: 'daily',
      p_weekdays: [1, 2, 3, 4, 5, 6, 7],
      p_color: 'blue'
    });
    setIsJoining(false);
    if (error) return Alert.alert('Could not join chain', error.message);
    if (!data) return Alert.alert('Could not join chain', 'The server did not return a chain.');
    await setSelectedChainId(data);
    await clearPendingInvitationToken();
    await queryClient.invalidateQueries({ queryKey: ['chains'] });
    router.replace('/(tabs)');
  }

  if (!token) return <SafeAreaView className="flex-1 items-center justify-center bg-paper px-6"><Text className="text-center text-lg text-ink">This invite link is incomplete.</Text></SafeAreaView>;

  return <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}><View className="flex-1 gap-7 px-6 py-10"><View className="gap-3"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Join the chain.</Text><Text className="text-base leading-6 text-ink-muted">Pick the one thing you will do. You can refine its schedule and appearance after joining.</Text></View><View className="gap-2"><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Your goal</Text><TextInput autoFocus className="rounded-3xl border border-rule bg-paper-raised px-4 py-4 text-base text-ink" onChangeText={setGoalName} placeholder="Read every day" placeholderTextColor="#68736C" value={goalName} /></View><Pressable className="mt-auto items-center rounded-[22px] bg-lime px-5 py-4 disabled:opacity-40" disabled={!goalName.trim() || isJoining} onPress={joinChain}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{auth.session ? (isJoining ? 'Joining...' : 'Join chain') : 'Continue to sign in'}</Text></Pressable></View></SafeAreaView>;
}
