import { router } from 'expo-router';
import { Image } from 'react-native';
import { Link2 } from 'lucide-react-native';

import { Pressable, Text, View, SafeAreaView } from '@/tw';

export default function WelcomeScreen(): React.ReactNode {
  return (
    <SafeAreaView className="flex-1 bg-paper" edges={['top', 'bottom']}>
      <View className="flex-1 justify-between px-6 py-10">
        <View className="gap-5">
          <View className="flex-row items-center gap-3"><Image accessibilityLabel="DYFT logo" source={require('../../logo-dyft.png')} style={{ height: 44, width: 44 }} /><Text className="text-sm font-bold uppercase tracking-[3px] text-ink-muted">DYFT</Text></View>
          <View className="gap-2">
            <Text className="text-5xl font-bold leading-[52px] text-ink">Do your thing.</Text>
            <Text className="text-5xl font-bold leading-[52px] text-ink">Don't ruin ours.</Text>
          </View>
          <View className="mt-8 flex-row items-center gap-3">
            <View className="h-14 w-14 items-center justify-center rounded-full border-2 border-ink bg-paper-raised"><Link2 color="#201F1B" size={26} /></View>
            <View className="h-[2px] flex-1 bg-ink" />
            <View className="h-14 w-14 rounded-full border-2 border-ink bg-paper-raised" />
            <View className="h-[2px] flex-1 bg-ink" />
            <View className="h-14 w-14 rounded-full border-2 border-ink bg-paper-raised" />
          </View>
        </View>

        <View className="gap-4">
          <Pressable className="items-center rounded-[22px] bg-lime px-5 py-4" onPress={() => router.push('/(auth)/email')}><Text className="text-base text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Start a chain</Text></Pressable>
          <Text className="text-center text-sm text-ink-muted">Set your goal. Make it everyone's problem.</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
