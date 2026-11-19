import { View } from "react-native";

import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import { Icon } from "./Icon";
import { Text } from "./Text";

interface ErrorBannerProps {
  message?: string | null;
  className?: string;
}

/** Renders nothing when there is no message. */
export function ErrorBanner({ message, className }: ErrorBannerProps) {
  if (!message) return null;

  return (
    <View
      accessibilityRole="alert"
      className={cn(
        "flex-row items-start gap-3 rounded-2xl border border-danger-100 bg-danger-50 p-4",
        className,
      )}
    >
      <Icon name="alert-circle" size={20} color={colors.danger[600]} />
      <Text
        weight="medium"
        className="flex-1 text-sm leading-5 text-danger-700"
      >
        {message}
      </Text>
    </View>
  );
}
