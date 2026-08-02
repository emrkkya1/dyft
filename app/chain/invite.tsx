import { router } from 'expo-router';
import { Copy, Share2, X } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { Alert, Share } from 'react-native';
import { useQuery } from '@tanstack/react-query';

import { getChains, getSelectedChainId } from '@/lib/chain-data';
import { supabase } from '@/lib/supabase';
import { useAuthState } from '@/providers/auth-provider';
import { Pressable, Text, View, SafeAreaView } from '@/tw';

export default function InviteScreen(): React.ReactNode {
  const auth = useAuthState();
  const [selectedChainId, setSelectedChainId] = useState<string | null>(null);
  const chainsQuery = useQuery({ queryKey: ['chains'], queryFn: getChains, enabled: auth.isConfigured && Boolean(auth.session) });
  const chain = chainsQuery.data?.find((item) => item.id === selectedChainId) ?? chainsQuery.data?.[0];

  useEffect(() => {
    getSelectedChainId().then(setSelectedChainId);
  }, []);

  async function createInviteLink(): Promise<string | null> {
    if (!supabase || !chain) return null;
    const { data, error } = await supabase.rpc('create_invitation', { p_chain_id: chain.id });
    if (error) {
      Alert.alert('Could not create invitation', error.message);
      return null;
    }
    const token = data?.[0]?.token;
    if (!token) {
      Alert.alert('Could not create invitation', 'The server did not return an invitation token.');
      return null;
    }
    return `dyft://invite?token=${token}`;
  }

  async function shareInvite(): Promise<void> {
    const link = await createInviteLink();
    if (link) await Share.share({ message: `Join my DYFT chain: ${link}` });
  }

  async function copyInvite(): Promise<void> {
    const link = await createInviteLink();
    if (!link) return;
    await Clipboard.setStringAsync(link);
    Alert.alert('Invite link copied', 'Share it with a friend before it expires in seven days.');
  }

  return <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}><View className="flex-1 gap-7 px-5 py-5"><View className="flex-row items-center justify-between"><Text className="text-xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Invite friends</Text><Pressable accessibilityLabel="Close" onPress={() => router.back()}><X color="#17201C" size={24} /></Pressable></View><View className="gap-3"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Make it shared.</Text><Text className="text-base leading-6 text-ink-muted">Each person picks their own goal, schedule, icon, and color. Two noncompliant days in a row snap the streak for everyone.</Text></View><View className="gap-3 rounded-[28px] bg-ink p-5"><Text className="text-sm uppercase tracking-[1.5px] text-[#B9C4BA]" style={{ fontFamily: 'Manrope_700Bold' }}>{chain?.name ?? 'Choose a chain'}</Text><Text className="text-base text-paper">{chain?.description || 'Invite a friend to keep this promise together.'}</Text><Text className="text-base text-lime">Invites expire after 7 days.</Text></View><View className="mt-auto gap-3"><Pressable className="flex-row items-center justify-center gap-2 rounded-[22px] bg-lime px-5 py-4 disabled:opacity-40" disabled={!chain} onPress={shareInvite}><Share2 color="#17201C" size={19} /><Text className="text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Share invite link</Text></Pressable><Pressable className="flex-row items-center justify-center gap-2 rounded-[22px] border border-rule bg-paper-raised px-5 py-4 disabled:opacity-40" disabled={!chain} onPress={copyInvite}><Copy color="#17201C" size={19} /><Text className="text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Copy link</Text></Pressable></View></View></SafeAreaView>;
}
