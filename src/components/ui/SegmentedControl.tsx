import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";

import { Text } from "./Text";

interface SegmentedControlProps<T extends string> {
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

const PADDING = 4;

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const [width, setWidth] = useState(0);
  const segmentWidth = width > 0 ? (width - PADDING * 2) / options.length : 0;
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  const translateX = useSharedValue(0);
  const hasPositioned = useRef(false);

  useEffect(() => {
    if (segmentWidth === 0) return;
    const target = index * segmentWidth;
    // Jump into place on first layout, then animate between tabs.
    if (hasPositioned.current) {
      translateX.value = withSpring(target, { damping: 22, stiffness: 260 });
    } else {
      translateX.value = target;
      hasPositioned.current = true;
    }
  }, [index, segmentWidth, translateX]);

  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className={cn("h-12 flex-row rounded-2xl bg-ink-100 p-1", className)}
    >
      {segmentWidth > 0 ? (
        <Animated.View
          style={[{ width: segmentWidth }, indicatorStyle]}
          className="absolute bottom-1 left-1 top-1 rounded-xl bg-white shadow-sm"
        />
      ) : null}

      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              selectionHaptic();
              onChange(option.value);
            }}
            className="flex-1 items-center justify-center"
          >
            <Text
              weight={selected ? "bold" : "medium"}
              className={cn(
                "text-sm",
                selected ? "text-primary-700" : "text-ink-500",
              )}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
