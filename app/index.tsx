import { ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import { getCurrentProfileName } from '@/lib/profile';
import { useAuthState } from '@/providers/auth-provider';
import { View } from '@/tw';

export default function IndexScreen(): React.ReactNode {
  const auth = useAuthState();
  const profileQuery = useQuery({
    queryKey: ['profile', auth.session?.user.id],
    queryFn: getCurrentProfileName,
    enabled: Boolean(auth.session)
  });

  if (auth.isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-paper">
        <ActivityIndicator color="#201F1B" />
      </View>
    );
  }

  if (auth.isDemo) return <Redirect href="/(tabs)" />;
  if (auth.session && profileQuery.isLoading) return <View className="flex-1 items-center justify-center bg-paper"><ActivityIndicator color="#201F1B" /></View>;
  if (auth.session && !profileQuery.data) return <Redirect href="/(auth)/profile" />;
  if (auth.session) return <Redirect href="/(tabs)" />;

  return <Redirect href="/(auth)/welcome" />;
}
