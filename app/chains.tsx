import { router } from 'expo-router';
import { Check, Plus, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { getChains, getSelectedChainId, setSelectedChainId } from '@/lib/chain-data';
import { useAuthState } from '@/providers/auth-provider';
import { Pressable, Text, View, SafeAreaView } from '@/tw';

const demoChains = [
  { id: 'night-readers', name: 'Night readers', description: 'Due today', streak: '12' },
  { id: 'sunday-reset', name: 'Sunday reset', description: 'Clear today', streak: '4' },
  { id: 'gym-buddies', name: 'Gym buddies', description: 'Chain on ice', streak: '0' }
];

export default function ChainsScreen(): React.ReactNode {
  const auth = useAuthState();
  const isLive = auth.isConfigured && Boolean(auth.session);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const chainsQuery = useQuery({ queryKey: ['chains'], queryFn: getChains, enabled: isLive });

  useEffect(() => {
    if (!isLive) return;
    getSelectedChainId().then(setSelectedId);
  }, [isLive]);

  if (isLive && chainsQuery.isLoading) return <SafeAreaView className="flex-1 items-center justify-center bg-paper"><ActivityIndicator color="#17201C" /></SafeAreaView>;
  const chains = isLive ? (chainsQuery.data ?? []).map((chain) => ({ id: chain.id, name: chain.name, description: chain.description || 'Shared chain', streak: '...' })) : demoChains;

  async function selectChain(chainId: string): Promise<void> {
    if (isLive) await setSelectedChainId(chainId);
    setSelectedId(chainId);
    router.back();
  }

  return <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}><View className="flex-1 gap-6 px-5 py-5"><View className="flex-row items-center justify-between"><View><Text className="text-xs uppercase tracking-[3px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>DYFT</Text><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Your chains</Text></View><Pressable accessibilityLabel="Close" className="h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper-raised" onPress={() => router.back()}><X color="#17201C" size={21} /></Pressable></View><View className="overflow-hidden rounded-[28px] border border-rule bg-paper-raised">{chains.map((chain) => <Pressable accessibilityRole="button" accessibilityState={{ selected: selectedId === chain.id || (!selectedId && chain === chains[0]) }} className="flex-row items-center gap-4 border-b border-rule px-5 py-5 last:border-b-0" key={chain.id} onPress={() => selectChain(chain.id)}><View className="h-12 w-12 items-center justify-center rounded-[16px] bg-ink"><Text className="text-paper" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>{chain.streak}</Text></View><View className="flex-1"><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>{chain.name}</Text><Text className="mt-0.5 text-sm text-ink-muted">{chain.description}</Text></View>{selectedId === chain.id || (!selectedId && chain === chains[0]) ? <Check color="#19A58A" size={20} strokeWidth={2.7} /> : null}</Pressable>)}</View><Pressable className="mt-auto flex-row items-center justify-center gap-2 rounded-[22px] bg-lime px-5 py-4" onPress={() => router.replace('/chain/create')}><Plus color="#17201C" size={20} /><Text className="text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>New chain</Text></Pressable></View></SafeAreaView>;
}
