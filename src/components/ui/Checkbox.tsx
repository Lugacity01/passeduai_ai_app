import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import { Icon } from "./Icon";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  error?: boolean;
  accessibilityLabel: string;
}

export function Checkbox({
  checked,
  onChange,
  children,
  error,
  accessibilityLabel,
}: CheckboxProps) {
  return (
    <View className="flex-row items-start gap-3">
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ checked }}
        hitSlop={8}
        onPress={() => onChange(!checked)}
        className={cn(
          "mt-0.5 h-[22px] w-[22px] items-center justify-center rounded-md border-2",
          checked
            ? "border-primary-700 bg-primary-700"
            : error
              ? "border-danger-500 bg-white"
              : "border-ink-300 bg-white",
        )}
      >
        {checked ? (
          <Icon name="checkmark" size={14} color={colors.white} />
        ) : null}
      </Pressable>
      <View className="flex-1">{children}</View>
    </View>
  );
}
