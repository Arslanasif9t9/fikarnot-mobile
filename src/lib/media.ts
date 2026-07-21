import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

/**
 * Photos are shrunk before they ever leave the phone.
 *
 * The picker's `quality` option only re-compresses; it does not change the
 * pixel dimensions, so a 12MP camera photo still arrives at 2-4MB. That broke
 * ordering twice over: the server rejects anything above 2MB, and Vercel
 * refuses a request body over ~4.5MB before our code runs at all — which the
 * app could only report as "something went wrong".
 *
 * 1280px on the long edge is plenty for an operator judging a broken tap or a
 * prescription, and at quality 0.5 lands around 150-350KB — small enough that
 * the upload finishes fast and rarely drops on weak mobile data (the "no
 * internet" failures were slow multi-megabyte uploads timing out).
 */
const MAX_EDGE = 1280;
const JPEG_QUALITY = 0.5;

async function shrink(uri: string): Promise<string> {
  try {
    const context = ImageManipulator.ImageManipulator.manipulate(uri);
    context.resize({ width: MAX_EDGE });
    const image = await context.renderAsync();
    const result = await image.saveAsync({
      compress: JPEG_QUALITY,
      format: ImageManipulator.SaveFormat.JPEG,
    });
    return result.uri;
  } catch {
    // Never lose the photo over a resize failure — the server still accepts
    // anything under its own limit and rejects the rest with a clear message.
    return uri;
  }
}

/**
 * Pick images from the library (order photos). Returns local URIs, capped at
 * `remaining` so the total never exceeds the server's 4-photo limit.
 */
export async function pickPhotos(remaining: number): Promise<string[]> {
  if (remaining <= 0) return [];
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return [];

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: remaining,
    quality: 0.6,
  });
  if (result.canceled) return [];
  return Promise.all(result.assets.map((a) => shrink(a.uri)));
}

/** Snap a single photo with the camera. */
export async function takePhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
  if (result.canceled) return null;
  const uri = result.assets[0]?.uri;
  return uri ? shrink(uri) : null;
}
