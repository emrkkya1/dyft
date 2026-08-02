import { router } from 'expo-router';
import { ChevronRight, X } from 'lucide-react-native';
import { Alert } from 'react-native';

import { Pressable, ScrollView, Text, View, SafeAreaView } from '@/tw';

export default function SettingsScreen(): React.ReactNode {
  return <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}><View className="flex-row items-center justify-between px-5 pb-2 pt-4"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>Chain settings</Text><Pressable accessibilityLabel="Close" onPress={() => router.back()}><X color="#17201C" size={24} /></Pressable></View><ScrollView contentContainerClassName="gap-6 px-5 py-5"><Section title="Night readers" values={['Rename chain', 'Timezone: Europe/Istanbul (locked)']} /><Section title="Your goal" values={['Read 20 pages', 'Every day', 'Edit goal for tomorrow']} /><Section title="Members" values={['Emre - active', 'Sam - active', 'Manage members']} /><Section title="Activity" values={['Sam joined the chain', 'Emre created the chain']} /><Pressable onPress={() => Alert.alert('Leave Night readers?', 'You stay responsible until tomorrow.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Leave tomorrow', style: 'destructive' }])}><Text className="text-break" style={{ fontFamily: 'Manrope_700Bold' }}>Leave chain</Text></Pressable></ScrollView></SafeAreaView>;
}

function Section(props: { title: string; values: string[] }): React.ReactNode {
  const { title, values } = props;
  return <View className="gap-2"><Text className="text-sm uppercase tracking-[1.5px] text-ink-muted" style={{ fontFamily: 'Manrope_700Bold' }}>{title}</Text><View className="overflow-hidden rounded-[24px] border border-rule bg-paper-raised">{values.map((value) => <View className="flex-row items-center justify-between border-b border-rule px-5 py-4 last:border-b-0" key={value}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_600SemiBold' }}>{value}</Text><ChevronRight color="#68736C" size={18} /></View>)}</View></View>;
}
