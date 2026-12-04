import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";
import { colors } from "@/theme";

import { Icon } from "./Icon";
import { Text } from "./Text";

interface ChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Part of a multi-select group (checkbox semantics instead of radio). */
  multiple?: boolean;
  /** Selected and can't be changed, e.g. a compulsory subject. */
  locked?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
  /** Defaults to the label. */
  accessibilityLabel?: string;
  className?: string;
}

export function Chip({
  label,
  selected,
  onPress,
  multiple = false,
  locked = false,
  disabled = false,
  size = "md",
  accessibilityLabel = label,
  className,
}: ChipProps) {
  const inactive = disabled || locked;

  return (
    <Pressable
      accessibilityRole={multiple ? "checkbox" : "radio"}
      accessibilityLabel={
        locked ? `${accessibilityLabel}, required` : accessibilityLabel
      }
      accessibilityState={{ checked: selected, disabled: inactive }}
      disabled={inactive}
      onPress={() => {
        selectionHaptic();
        onPress();
      }}
      className={cn(
        "flex-row items-center justify-center gap-1.5 rounded-xl border-[1.5px]",
        size === "sm" ? "h-9 px-3" : "h-11 px-4",
        selected
          ? "border-primary-700 bg-primary-700"
          : "border-ink-200 bg-white active:bg-ink-50",
        disabled && !selected && "opacity-40",
        className,
      )}
    >
      {locked ? (
        <Icon name="lock-closed" size={12} color={colors.accent[300]} />
      ) : multiple && selected ? (
        <Icon name="checkmark" size={14} color={colors.white} />
      ) : null}
      <View>
        <Text
          weight="semibold"
          className={cn(
            size === "sm" ? "text-[13px]" : "text-sm",
            selected ? "text-white" : "text-ink-700",
          )}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
