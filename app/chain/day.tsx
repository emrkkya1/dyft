import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Pause } from 'lucide-react-native';

import { Pressable, Text, View, SafeAreaView } from '@/tw';

export default function DayScreen(): React.ReactNode {
  const { date = 'Saturday, August 2', state = 'normal' } = useLocalSearchParams<{ date: string; state: string }>();
  const frozen = state === 'frozen';
  const broken = state === 'broken';

  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}>
      <View className="flex-1 gap-7 px-5 py-5"><Pressable className="flex-row items-center gap-2" onPress={() => router.back()}><ArrowLeft color="#17201C" size={20} /><Text className="text-ink" style={{ fontFamily: 'Manrope_600SemiBold' }}>Back to chain</Text></Pressable><View className="gap-3"><Text className="text-4xl text-ink" style={{ fontFamily: 'DMSerifDisplay_400Regular' }}>{date}</Text>{frozen ? <View className="flex-row items-center gap-2"><Pause color="#6F9CAD" size={18} /><Text className="text-sm uppercase tracking-[1.5px] text-ice" style={{ fontFamily: 'Manrope_700Bold' }}>Chain on ice</Text></View> : null}{broken ? <Text className="text-sm uppercase tracking-[1.5px] text-break" style={{ fontFamily: 'Manrope_700Bold' }}>The chain snapped</Text> : null}<Text className="text-base text-ink-muted">{frozen ? 'One miss. Tomorrow decides it.' : broken ? 'Oof. Run it back.' : 'Everyone can see what happened here.'}</Text></View><View className="overflow-hidden rounded-[28px] border border-rule bg-paper-raised"><MemberRow color="#466BE8" goal="Read 20 pages" name="Emre" status={frozen || broken ? 'Missed' : 'Pending'} /><MemberRow color="#E76855" goal="Write one page" name="Sam" status={broken ? 'Missed' : 'Completed'} /></View>{frozen ? <View className="mt-auto gap-3"><Text className="text-center text-sm text-ink-muted">You can repair this day before tomorrow's midnight.</Text><Pressable className="items-center rounded-[22px] bg-lime px-5 py-4"><Text className="text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Fix yesterday</Text></Pressable></View> : null}</View>
    </SafeAreaView>
  );
}

function MemberRow(props: { color: string; goal: string; name: string; status: string }): React.ReactNode {
  const { color, goal, name, status } = props;
  return <View className="flex-row items-center gap-3 border-b border-rule px-5 py-5 last:border-b-0"><View className="h-10 w-10 items-center justify-center rounded-full" style={{ backgroundColor: color }}><Text className="font-bold text-white">{name[0]}</Text></View><View className="flex-1"><Text className="font-bold text-ink">{name}</Text><Text className="text-sm text-ink-muted">{goal}</Text></View><Text className="text-sm font-semibold text-ink">{status}</Text></View>;
}
