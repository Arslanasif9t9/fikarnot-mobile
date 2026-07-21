import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { API_BASE } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import { useSettings } from '@/stores/settings';

// Registers the phone for order-status push notifications.
//
// Everything here is best-effort and wrapped so it can never crash the app or
// block sign-in:
//   • Simulators have no push hardware.
//   • On Android, getExpoPushTokenAsync throws until the project has FCM
//     credentials on EAS — a one-time owner step. Until then this quietly does
//     nothing and the app behaves exactly as before.
//
// When a token is obtained it is sent to /api/mobile/push/register, which
// stores it on the user so the server can push order updates (see
// src/lib/notifications.ts on the backend).

// Show a banner + play a sound even when the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function postToken(token: string | null): Promise<void> {
  const auth = useAuth.getState().token;
  if (!auth) return;
  // Send the current app language too, so order pushes arrive in the language
  // the customer actually picked (ur | en), not whatever was set at signup.
  const language = useSettings.getState().language;
  try {
    await fetch(`${API_BASE}/api/mobile/push/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth}` },
      body: JSON.stringify({ token, language }),
    });
  } catch {
    /* offline — the next app open will try again */
  }
}

/** Ask permission, get the Expo token, and register it with the backend. */
export async function registerForPush(): Promise<void> {
  try {
    if (!Device.isDevice) return; // no push on simulators

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Order updates',
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: '#0E7A46',
      });
    }

    const existing = await Notifications.getPermissionsAsync();
    let granted = existing.granted;
    if (!granted && existing.canAskAgain) {
      const asked = await Notifications.requestPermissionsAsync();
      granted = asked.granted;
    }
    if (!granted) return;

    const projectId =
      Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) return;

    const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
    if (token) await postToken(token);
  } catch {
    // FCM not configured yet, permission race, or offline — never fatal.
  }
}

/** Clear the token on logout so a signed-out phone stops receiving pushes. */
export async function unregisterForPush(): Promise<void> {
  await postToken(null);
}

/** Subscribe to taps on a notification → returns an unsubscribe fn.
 *  `onOrder` fires with the orderId carried in the notification payload. */
export function addNotificationTapListener(onOrder: (orderId: string) => void) {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const orderId = response.notification.request.content.data?.orderId;
    if (typeof orderId === 'string' && orderId) onOrder(orderId);
  });
  return () => sub.remove();
}
