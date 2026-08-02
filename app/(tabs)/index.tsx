import * as Crypto from 'expo-crypto';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { ArrowLeft, Plus, Settings } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { ChainTimeline } from '@/components/chain-timeline';
import { getChains, getSelectedChainId, getTimeline, setSelectedChainId } from '@/lib/chain-data';
import { fixtureChain, fixtureDays, fixtureMembers } from '@/lib/chain-fixture';
import { supabase } from '@/lib/supabase';
import { useAuthState } from '@/providers/auth-provider';
import { Pressable, ScrollView, Text, View, SafeAreaView } from '@/tw';

export default function ChainScreen(): React.ReactNode {
  const auth = useAuthState();
  const queryClient = useQueryClient();
  const isLive = auth.isConfigured && Boolean(auth.session);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const chainsQuery = useQuery({ queryKey: ['chains'], queryFn: getChains, enabled: isLive });
  const selectedChain = chainsQuery.data?.find((chain) => chain.id === selectedId) ?? chainsQuery.data?.[0];
  const timelineQuery = useQuery({ queryKey: ['chain-timeline', selectedChain?.id], queryFn: () => getTimeline(selectedChain!), enabled: Boolean(selectedChain) });

  useEffect(() => {
    if (!isLive || !chainsQuery.data?.length) return;
    getSelectedChainId().then((storedId) => {
      const nextId = chainsQuery.data?.some((chain) => chain.id === storedId) ? storedId : chainsQuery.data?.[0]?.id ?? null;
      setSelectedId(nextId);
      if (nextId) setSelectedChainId(nextId);
    });
  }, [chainsQuery.data, isLive]);

  const timeline = isLive ? timelineQuery.data : { days: fixtureDays, members: fixtureMembers, streak: 12, todayDate: '2026-08-02' };
  const chain = isLive ? selectedChain : fixtureChain;
  const today = timeline?.days.find((day) => day.isToday);
  const isCheckedIn = Boolean(today && today.members.every((member) => member.state !== 'pending'));
  const statusMessage = isCheckedIn ? 'You are set for today.' : 'Your segment is waiting below.';

  async function handleCheckIn(): Promise<void> {
    if (!isLive || !selectedChain || !timeline || !supabase) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }
    setIsCheckingIn(true);
    const { error } = await supabase.rpc('set_check_in', {
      p_chain_id: selectedChain.id,
      p_chain_date: timeline.todayDate,
      p_action: 'checked_in',
      p_client_request_id: Crypto.randomUUID()
    });
    setIsCheckingIn(false);
    if (error) return Alert.alert('Could not check in', error.message);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    queryClient.invalidateQueries({ queryKey: ['chain-timeline', selectedChain.id] });
  }

  if (isLive && chainsQuery.isLoading) return <LoadingState />;
  if (isLive && !chainsQuery.data?.length) return <EmptyState />;
  if (isLive && timelineQuery.isLoading) return <LoadingState />;
  if (!chain || !timeline) return <LoadingState />;

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top']}>
      <View className="flex-1">
        <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerClassName="gap-4 px-5 pb-40 pt-5">
          <View className="flex-row items-center justify-between">
            <Pressable accessibilityLabel="Choose another chain" className="flex-row items-center gap-1.5 rounded-full border border-rule bg-paper-raised px-3 py-2" onPress={() => router.push('/chains')}><ArrowLeft color="#17201C" size={16} strokeWidth={2.5} /><Text className="text-xs text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Back</Text></Pressable>
            <Pressable accessibilityLabel="Create a new chain" className="flex-row items-center gap-1 rounded-full bg-lime px-3 py-2" onPress={() => router.push('/chain/create')}><Plus color="#17201C" size={15} strokeWidth={2.7} /><Text className="text-[10px] text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>NEW</Text></Pressable>
          </View>

          <View className="gap-1"><Text className="text-4xl leading-[44px] text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>{chain.name}</Text><Text className="text-sm text-ink-muted">{chain.description || 'A shared promise, one day at a time.'}</Text></View>

          <View className="flex-row items-center rounded-[24px] bg-ink px-4 py-4">
            <View className="h-[92px] w-[92px] items-center justify-center rounded-[24px] bg-lime"><Text className="text-6xl leading-[54px] text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>{timeline.streak}</Text><Text className="-mt-1 text-[11px] uppercase tracking-[2.2px] text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Days</Text></View>
            <View className="ml-4 flex-1"><Text className="text-[10px] uppercase tracking-[1.8px] text-[#B9C4BA]" style={{ fontFamily: 'Manrope_700Bold' }}>Current streak</Text><Text className="mt-1 text-base text-paper" style={{ fontFamily: 'Manrope_700Bold' }}>{timeline.streak === 1 ? 'One day in a row.' : `${timeline.streak} days in a row.`}</Text><Text className="mt-0.5 text-xs text-[#B9C4BA]">{statusMessage}</Text></View>
            <View className="flex-row gap-2"><Pressable accessibilityLabel="Invite a friend" className="h-9 w-9 items-center justify-center rounded-full bg-[#2D3A33]" onPress={() => router.push('/chain/invite')}><Plus color="#D8F04A" size={17} strokeWidth={2.5} /></Pressable><Pressable accessibilityLabel="Open chain rules" className="h-9 w-9 items-center justify-center rounded-full bg-[#2D3A33]" onPress={() => router.push('/chain/settings')}><Settings color="#D8F04A" size={16} strokeWidth={2.3} /></Pressable></View>
          </View>

          <ChainTimeline days={timeline.days} members={timeline.members} onDayPress={(day) => router.push({ pathname: '/chain/day', params: { date: `${day.weekday}, ${day.month} ${day.day}`, state: day.state } })} />
        </ScrollView>

        <View className="absolute bottom-0 left-0 right-0 border-t border-rule bg-paper-raised px-5 pb-5 pt-3"><Text className="mb-3 text-center text-xs uppercase tracking-[1px] text-ink-muted" style={{ fontFamily: 'Manrope_600SemiBold' }}>{statusMessage}</Text><Pressable accessibilityRole="button" className={`items-center rounded-[22px] px-5 py-4 ${isCheckedIn ? 'bg-rule' : 'bg-lime'}`} disabled={isCheckedIn || isCheckingIn} onPress={handleCheckIn}><Text className={`text-base ${isCheckedIn ? 'text-ink-muted' : 'text-ink'}`} style={{ fontFamily: 'Manrope_700Bold' }}>{isCheckingIn ? 'Checking in...' : isCheckedIn ? 'Checked in' : 'I did my thing'}</Text></Pressable></View>
      </View>
    </SafeAreaView>
  );
}

function LoadingState(): React.ReactNode {
  return <SafeAreaView className="flex-1 items-center justify-center bg-paper"><ActivityIndicator color="#17201C" /></SafeAreaView>;
}

function EmptyState(): React.ReactNode {
  return <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}><View className="flex-1 justify-between px-6 py-10"><View className="gap-3"><Text className="text-xs uppercase tracking-[3px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>DYFT</Text><Text className="text-5xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Start your first chain.</Text><Text className="text-base leading-6 text-ink-muted">Choose a goal, give it a rhythm, and invite someone when you are ready.</Text></View><Pressable className="items-center rounded-[22px] bg-lime px-5 py-4" onPress={() => router.push('/chain/create')}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Create a chain</Text></Pressable></View></SafeAreaView>;
}
