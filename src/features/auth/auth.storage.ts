import * as ExpoSecureStore from "expo-secure-store";
import { Platform } from "react-native";

import type { User } from "./auth.types";

/**
 * SecureStore (Keychain / Keystore) on devices. It has no web build, so the
 * web preview falls back to localStorage, which is fine for development.
 */
const SecureStore =
  Platform.OS === "web"
    ? {
        setItemAsync: async (key: string, value: string) =>
          localStorage.setItem(key, value),
        getItemAsync: async (key: string) => localStorage.getItem(key),
        deleteItemAsync: async (key: string) => localStorage.removeItem(key),
      }
    : ExpoSecureStore;

const ACCESS_TOKEN_KEY = "passedu_access_token";
const REFRESH_TOKEN_KEY = "passedu_refresh_token";
const USER_KEY = "passedu_user";

export const authStorage = {
  async saveTokens(accessToken: string, refreshToken: string) {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
    ]);
  },

  async saveUser(user: User) {
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(user));
  },

  async getUser(): Promise<User | null> {
    const value = await SecureStore.getItemAsync(USER_KEY);

    if (!value) return null;

    try {
      return JSON.parse(value) as User;
    } catch {
      return null;
    }
  },

  async saveAccessToken(accessToken: string) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
  },

  async saveRefreshToken(refreshToken: string) {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  },

  async getAccessToken() {
    return SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken() {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },

  async clearSession() {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_KEY),
    ]);
  },
};
