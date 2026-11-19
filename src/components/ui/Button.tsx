import {
  ActivityIndicator,
  Pressable,
  View,
  type PressableProps,
} from "react-native";

import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "light"
  | "outlineLight";
type Size = "md" | "lg";

const variantStyles: Record<
  Variant,
  { container: string; label: string; icon: string }
> = {
  primary: {
    container: "bg-primary-700 active:bg-primary-800",
    label: "text-white",
    icon: colors.white,
  },
  secondary: {
    container: "bg-primary-50 active:bg-primary-100",
    label: "text-primary-700",
    icon: colors.primary[700],
  },
  outline: {
    container: "border-[1.5px] border-ink-200 bg-white active:bg-ink-50",
    label: "text-ink-900",
    icon: colors.ink[900],
  },
  ghost: {
    container: "bg-transparent active:bg-primary-50",
    label: "text-primary-700",
    icon: colors.primary[700],
  },
  danger: {
    container: "bg-danger-50 active:bg-danger-100",
    label: "text-danger-700",
    icon: colors.danger[700],
  },
  // For use on the dark brand gradient.
  light: {
    container: "bg-white active:bg-primary-50",
    label: "text-primary-800",
    icon: colors.primary[800],
  },
  outlineLight: {
    container: "border-[1.5px] border-white/30 bg-white/10 active:bg-white/20",
    label: "text-white",
    icon: colors.white,
  },
};

const sizeStyles: Record<Size, { container: string; label: string }> = {
  md: { container: "h-12 rounded-xl px-5", label: "text-[15px]" },
  lg: { container: "h-14 rounded-2xl px-6", label: "text-base" },
};

interface ButtonProps extends Omit<PressableProps, "children"> {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  leftIcon?: IconName;
  rightIcon?: IconName;
  className?: string;
}

export function Button({
  label,
  variant = "primary",
  size = "lg",
  loading = false,
  leftIcon,
  rightIcon,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const styles = variantStyles[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={cn(
        "flex-row items-center justify-center",
        sizeStyles[size].container,
        styles.container,
        isDisabled && "opacity-50",
        className,
      )}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={styles.icon} />
      ) : (
        <View className="flex-row items-center gap-2">
          {leftIcon ? (
            <Icon name={leftIcon} size={18} color={styles.icon} />
          ) : null}
          <Text
            weight="bold"
            className={cn(sizeStyles[size].label, styles.label)}
          >
            {label}
          </Text>
          {rightIcon ? (
            <Icon name={rightIcon} size={18} color={styles.icon} />
          ) : null}
        </View>
      )}
    </Pressable>
  );
}
