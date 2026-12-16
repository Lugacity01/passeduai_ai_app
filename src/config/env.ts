import Constants from "expo-constants";
import { Platform } from "react-native";

// Expo inlines EXPO_PUBLIC_* variables at build time, so each one must be
// referenced as a literal `process.env.NAME` expression.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
const proxyPort = process.env.EXPO_PUBLIC_API_PROXY_PORT;

if (!apiUrl) {
  throw new Error(
    "EXPO_PUBLIC_API_URL is not set. Copy .env.example to .env and restart Expo.",
  );
}

/** The machine serving this dev build, e.g. "172.16.100.73". */
function devHost() {
  if (Platform.OS === "web") {
    return typeof window === "undefined" ? null : window.location.hostname;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  return hostUri ? hostUri.split(":")[0] : null;
}

/**
 * In development, EXPO_PUBLIC_API_PROXY_PORT sends API calls through
 * scripts/api-proxy.mjs on the laptop running Expo, for networks that
 * block the backend's host. Release builds always use EXPO_PUBLIC_API_URL.
 */
function resolveApiUrl(url: string) {
  const host = __DEV__ && proxyPort ? devHost() : null;
  return host ? `http://${host}:${proxyPort}` : url.replace(/\/+$/, "");
}

export const env = {
  apiUrl: resolveApiUrl(apiUrl),
  /** "mock" (default) uses sample exams; "live" calls the exam endpoints. */
  examSource: process.env.EXPO_PUBLIC_EXAM_SOURCE === "live" ? "live" : "mock",
} as const;
