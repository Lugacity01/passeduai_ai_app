import { Pressable, View } from "react-native";

import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";
import { colors } from "@/theme";

import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

interface OptionCardProps {
  title: string;
  description?: string;
  icon?: IconName;
  selected: boolean;
  onPress: () => void;
  className?: string;
}

/** A large, radio-style choice. */
export function OptionCard({
  title,
  description,
  icon,
  selected,
  onPress,
  className,
}: OptionCardProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={description ? `${title}, ${description}` : title}
      accessibilityState={{ checked: selected }}
      onPress={() => {
        selectionHaptic();
        onPress();
      }}
      className={cn(
        "flex-row items-center gap-4 rounded-2xl border-[1.5px] p-4",
        selected
          ? "border-primary-600 bg-primary-50"
          : "border-ink-200 bg-white active:bg-ink-50",
        className,
      )}
    >
      {icon ? (
        <View
          className={cn(
            "h-12 w-12 items-center justify-center rounded-xl",
            selected ? "bg-primary-700" : "bg-ink-100",
          )}
        >
          <Icon
            name={icon}
            size={22}
            color={selected ? colors.white : colors.ink[600]}
          />
        </View>
      ) : null}

      <View className="flex-1 gap-0.5">
        <Text weight="bold" className="text-[15px]">
          {title}
        </Text>
        {description ? (
          <Text className="text-[13px] leading-5 text-ink-500">
            {description}
          </Text>
        ) : null}
      </View>

      <View
        className={cn(
          "h-6 w-6 items-center justify-center rounded-full border-2",
          selected ? "border-primary-700 bg-primary-700" : "border-ink-300",
        )}
      >
        {selected ? (
          <Icon name="checkmark" size={14} color={colors.white} />
        ) : null}
      </View>
    </Pressable>
  );
}
