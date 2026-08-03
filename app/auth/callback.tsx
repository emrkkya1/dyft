import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { completeEmailLink } from '@/lib/email-link';
import { getPendingInvitationToken } from '@/lib/invitation';
import { getCurrentProfileName } from '@/lib/profile';
import { Pressable, Text, View, SafeAreaView } from '@/tw';

export default function AuthCallbackScreen(): React.ReactNode {
  const url = Linking.useURL();
  const { code } = useLocalSearchParams<{ code?: string }>();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const callbackUrl = url ?? (code ? `dyft://auth/callback?code=${encodeURIComponent(code)}` : null);
    if (!callbackUrl) return;
    completeEmailLink(callbackUrl)
      .then(async () => {
        const [profileName, invitationToken] = await Promise.all([getCurrentProfileName(), getPendingInvitationToken()]);
        router.replace(profileName ? (invitationToken ? { pathname: '/invite', params: { token: invitationToken } } : '/(tabs)') : '/(auth)/profile');
      })
      .catch((nextError: Error) => setError(nextError.message));
  }, [code, url]);

  return <SafeAreaView className="flex-1 items-center justify-center bg-paper px-6" edges={['top', 'bottom']}><View className="items-center gap-5"><ActivityIndicator color="#17201C" size="large" />{error ? <><Text className="text-center text-lg text-ink">This sign-in link could not be used.</Text><Text className="text-center text-sm text-ink-muted">{error}</Text><Pressable className="rounded-[22px] bg-lime px-5 py-4" onPress={() => router.replace('/(auth)/email')}><Text className="text-ink" style={{ fontFamily: 'Manrope_700Bold' }}>Request a new link</Text></Pressable></> : <Text className="text-center text-base text-ink-muted">Signing you in...</Text>}</View></SafeAreaView>;
}
