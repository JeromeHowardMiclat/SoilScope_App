import * as SecureStore from 'expo-secure-store';

export enum TokenKey {
  ID_TOKEN = 'idToken',
  REFRESH_TOKEN = 'refreshToken',
  USER_ID = 'userId'
}

export async function saveItem(key: TokenKey, value: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(key, value);
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
  }
}

export async function getItem(key: TokenKey): Promise<string | null> {
  try {
    const value = await SecureStore.getItemAsync(key);
    if (!value) {
      console.warn(`No value found for ${key}`);
    }
    return value;
  } catch (error) {
    console.error(`Error retrieving ${key}:`, error);
    return null;
  }
}

export async function deleteItem(key: TokenKey): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.error(`Error deleting ${key}:`, error);
  }
}