import AsyncStorage from '@react-native-async-storage/async-storage';

const pendingInvitationKey = 'dyft:pending-invitation-token';

export async function getPendingInvitationToken(): Promise<string | null> {
  return AsyncStorage.getItem(pendingInvitationKey);
}

export async function setPendingInvitationToken(token: string): Promise<void> {
  await AsyncStorage.setItem(pendingInvitationKey, token);
}

export async function clearPendingInvitationToken(): Promise<void> {
  await AsyncStorage.removeItem(pendingInvitationKey);
}
