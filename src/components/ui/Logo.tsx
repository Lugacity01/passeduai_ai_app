import { View } from "react-native";

import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import { Icon } from "./Icon";
import { Text } from "./Text";

interface LogoProps {
  /** "light" for dark backgrounds. */
  tone?: "light" | "dark";
  size?: "md" | "lg";
  showWordmark?: boolean;
}

export function Logo({
  tone = "dark",
  size = "md",
  showWordmark = true,
}: LogoProps) {
  const light = tone === "light";
  const large = size === "lg";
  const textSize = large ? "text-2xl" : "text-lg";

  return (
    <View className="flex-row items-center gap-3">
      <View
        className={cn(
          "items-center justify-center",
          large ? "h-14 w-14 rounded-[18px]" : "h-10 w-10 rounded-xl",
          light ? "border border-white/25 bg-white/15" : "bg-primary-700",
        )}
      >
        <Icon name="school" size={large ? 28 : 20} color={colors.white} />
      </View>
      {showWordmark ? (
        <Text
          weight="extrabold"
          className={cn(
            textSize,
            "tracking-tight",
            light ? "text-white" : "text-ink-900",
          )}
        >
          PassEdu
          <Text
            weight="extrabold"
            className={cn(
              textSize,
              light ? "text-accent-300" : "text-primary-500",
            )}
          >
            AI
          </Text>
        </Text>
      ) : null}
    </View>
  );
}
