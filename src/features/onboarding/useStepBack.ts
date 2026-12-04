import { useEffect } from "react";
import { BackHandler } from "react-native";

/**
 * While `enabled`, Android's back button calls `onBack` (e.g. returns to the
 * previous step of a form) instead of leaving the screen.
 */
export function useStepBack(enabled: boolean, onBack: () => void) {
  useEffect(() => {
    if (!enabled) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        onBack();
        return true;
      },
    );
    return () => subscription.remove();
  }, [enabled, onBack]);
}
