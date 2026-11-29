import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Cross-platform secure token storage.
 * Uses Expo SecureStore on native iOS/Android, and falls back to AsyncStorage on Web.
 */
export async function saveSecureItem(key: string, value: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  } catch (error) {
    // Fallback if SecureStore encounters keychain permission issues in dev
    await AsyncStorage.setItem(key, value).catch(() => {});
  }
}

export async function getSecureItem(key: string): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(key);
    }
    const result = await SecureStore.getItemAsync(key);
    if (result) return result;
    // Fallback to AsyncStorage if token was previously saved there
    return await AsyncStorage.getItem(key);
  } catch (error) {
    return await AsyncStorage.getItem(key).catch(() => null);
  }
}

export async function deleteSecureItem(key: string): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
      await AsyncStorage.removeItem(key).catch(() => {});
    }
  } catch (error) {
    await AsyncStorage.removeItem(key).catch(() => {});
  }
}
