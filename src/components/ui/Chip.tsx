import { Pressable } from "react-native";

import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";

import { Text } from "./Text";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  className?: string;
}

export function Chip({ label, selected, onPress, className }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        selectionHaptic();
        onPress();
      }}
      className={cn(
        "h-11 items-center justify-center rounded-xl border-[1.5px] px-4",
        selected
          ? "border-primary-700 bg-primary-700"
          : "border-ink-200 bg-white active:bg-ink-50",
        className,
      )}
    >
      <Text
        weight="semibold"
        className={cn("text-sm", selected ? "text-white" : "text-ink-700")}
      >
        {label}
      </Text>
    </Pressable>
  );
}
