import { Linking, Platform, Share } from 'react-native';

/** Public landing page used in share + invite messages — value prop + a direct
 *  APK download. The old fikarnot.vercel.app host sits behind Vercel SSO (a
 *  login wall), so links there were dead; -six is the public host. Swap for the
 *  Play Store link once the app is live there. */
export const APP_SHARE_URL = 'https://fikarnot-six.vercel.app/ur/download';

/**
 * Shares text through the OS sheet, falling back to WhatsApp.
 *
 * react-native-web's Share is a stub that rejects, and most phones here have
 * WhatsApp as the only sharing app people actually use — so a failed sheet
 * opens a WhatsApp compose window rather than doing nothing.
 */
export async function shareText(message: string) {
  try {
    const result = await Share.share({ message });
    if (result.action !== Share.dismissedAction) return true;
    // Dismissed on purpose — do not then shove WhatsApp in their face.
    return false;
  } catch {
    const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
    const web = `https://wa.me/?text=${encodeURIComponent(message)}`;
    try {
      if (Platform.OS !== 'web' && (await Linking.canOpenURL(url))) {
        await Linking.openURL(url);
      } else {
        await Linking.openURL(web);
      }
      return true;
    } catch {
      return false;
    }
  }
}
