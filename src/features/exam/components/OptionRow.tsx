import { Pressable, View } from "react-native";

import { Icon, Text } from "@/components/ui";
import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";
import { colors } from "@/theme";

import type { QuestionOption } from "../exam.types";

/**
 * idle: not chosen. chosen: the student's pick (answer hidden).
 * correct / wrong: shown once the answer is revealed.
 */
export type OptionState = "idle" | "chosen" | "correct" | "wrong";

const STYLES: Record<
  OptionState,
  { row: string; badge: string; badgeText: string }
> = {
  idle: {
    row: "border-ink-200 bg-white active:bg-ink-50",
    badge: "bg-ink-100",
    badgeText: "text-ink-700",
  },
  chosen: {
    row: "border-primary-600 bg-primary-50",
    badge: "bg-primary-700",
    badgeText: "text-white",
  },
  correct: {
    row: "border-success-500 bg-success-50",
    badge: "bg-success-600",
    badgeText: "text-white",
  },
  wrong: {
    row: "border-danger-500 bg-danger-50",
    badge: "bg-danger-600",
    badgeText: "text-white",
  },
};

export function OptionRow({
  option,
  state,
  disabled = false,
  onPress,
}: {
  option: QuestionOption;
  state: OptionState;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const styles = STYLES[state];
  const letter = option.key.toUpperCase();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={`Option ${letter}: ${option.text}`}
      accessibilityState={{
        checked: state !== "idle",
        disabled: disabled || !onPress,
      }}
      disabled={disabled || !onPress}
      onPress={() => {
        selectionHaptic();
        onPress?.();
      }}
      className={cn(
        "flex-row items-center gap-3 rounded-2xl border-[1.5px] p-3.5",
        styles.row,
      )}
    >
      <View
        className={cn(
          "h-8 w-8 items-center justify-center rounded-lg",
          styles.badge,
        )}
      >
        <Text weight="bold" className={cn("text-sm", styles.badgeText)}>
          {letter}
        </Text>
      </View>
      <Text className="flex-1 text-[15px] leading-[21px]">{option.text}</Text>
      {state === "correct" ? (
        <Icon name="checkmark-circle" size={22} color={colors.success[600]} />
      ) : state === "wrong" ? (
        <Icon name="close-circle" size={22} color={colors.danger[600]} />
      ) : null}
    </Pressable>
  );
}

/** How an option looks once the correct answer is shown. */
export function revealedState(
  optionKey: string,
  correctAnswer: string,
  userAnswer: string | null,
): OptionState {
  if (optionKey === correctAnswer) return "correct";
  if (optionKey === userAnswer) return "wrong";
  return "idle";
}
