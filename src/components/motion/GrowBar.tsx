import { useEffect } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

interface GrowBarProps {
  /** 0 to 100: share of the parent's width (or height when vertical). */
  percent: number;
  vertical?: boolean;
  delay?: number;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

/** A bar that grows from zero to its value, and eases to new values. */
export function GrowBar({
  percent,
  vertical = false,
  delay = 0,
  className,
  style,
}: GrowBarProps) {
  const reduceMotion = useReducedMotion();
  const target = Math.min(Math.max(percent, 0), 100);
  const size = useSharedValue(reduceMotion ? target : 0);

  useEffect(() => {
    size.value = reduceMotion
      ? target
      : withDelay(
          delay,
          withTiming(target, {
            duration: 700,
            easing: Easing.out(Easing.cubic),
          }),
        );
  }, [target, delay, reduceMotion, size]);

  const animatedStyle = useAnimatedStyle(() =>
    vertical ? { height: `${size.value}%` } : { width: `${size.value}%` },
  );

  return <Animated.View className={className} style={[style, animatedStyle]} />;
}
