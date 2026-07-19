import * as ImagePicker from 'expo-image-picker';

/**
 * Pick images from the library (order photos). Returns local URIs, capped at
 * `remaining` so the total never exceeds the server's 4-photo limit.
 * Quality 0.6 keeps files under the 2MB server cap for phone-camera JPEGs.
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
  return result.assets.map((a) => a.uri);
}

/** Snap a single photo with the camera. */
export async function takePhoto(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) return null;
  const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
  if (result.canceled) return null;
  return result.assets[0]?.uri ?? null;
}
