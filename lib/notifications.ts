import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

export async function requestAndRegisterPushToken(userId: string): Promise<{ ok: boolean; message: string }> {
  if (!Device.isDevice) return { ok: false, message: 'Push notifications need a physical device.' };
  const Notifications = await import('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true
    })
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('chain-reminders', {
      name: 'Chain reminders',
      importance: Notifications.AndroidImportance.HIGH
    });
  }
  const current = await Notifications.getPermissionsAsync();
  const permission = current.status === 'granted' ? current : await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') return { ok: false, message: 'Notification permission was not granted.' };
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) return { ok: false, message: 'Set the EAS project ID before registering push notifications.' };
  const token = await Notifications.getExpoPushTokenAsync({ projectId });
  if (!supabase) return { ok: false, message: 'Connect Supabase before registering notifications.' };
  const { error } = await supabase.from('push_tokens').upsert({
    user_id: userId,
    expo_push_token: token.data,
    platform: Platform.OS,
    enabled: true,
    last_seen_at: new Date().toISOString()
  }, { onConflict: 'user_id,expo_push_token' });
  if (error) return { ok: false, message: error.message };

  return { ok: true, message: 'Reminder notifications are on.' };
}
