import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

const enabled = Platform.OS === "ios" || Platform.OS === "android";

/** Light tick for selection changes (tabs, options). */
export function selectionHaptic() {
  if (enabled) Haptics.selectionAsync().catch(() => {});
}

export function successHaptic() {
  if (enabled) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {},
    );
  }
}
