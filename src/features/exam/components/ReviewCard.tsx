import { View } from "react-native";

import { Icon, Text } from "@/components/ui";
import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import type { ReviewItem } from "../exam.types";

import { OptionRow, revealedState } from "./OptionRow";

/** One answered question: the student's pick, the right answer and why. */
export function ReviewCard({
  item,
  number,
}: {
  item: ReviewItem;
  number: number;
}) {
  const { question, userAnswer, isCorrect } = item;

  return (
    <View className="gap-4 rounded-3xl border border-ink-100 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Text weight="bold" className="text-xs text-ink-500">
          Q{number} · {question.subject}
        </Text>
        <View
          className={cn(
            "flex-row items-center gap-1 rounded-full px-2.5 py-1",
            isCorrect
              ? "bg-success-50"
              : userAnswer === null
                ? "bg-ink-100"
                : "bg-danger-50",
          )}
        >
          <Icon
            name={
              isCorrect ? "checkmark" : userAnswer === null ? "remove" : "close"
            }
            size={12}
            color={
              isCorrect
                ? colors.success[600]
                : userAnswer === null
                  ? colors.ink[500]
                  : colors.danger[600]
            }
          />
          <Text
            weight="bold"
            className={cn(
              "text-xs",
              isCorrect
                ? "text-success-700"
                : userAnswer === null
                  ? "text-ink-600"
                  : "text-danger-700",
            )}
          >
            {isCorrect ? "Correct" : userAnswer === null ? "Skipped" : "Wrong"}
          </Text>
        </View>
      </View>

      <Text weight="semibold" className="text-[15px] leading-[22px]">
        {question.text}
      </Text>

      <View className="gap-2">
        {question.options.map((option) => (
          <OptionRow
            key={option.key}
            option={option}
            state={revealedState(
              option.key,
              question.correctAnswer,
              userAnswer,
            )}
          />
        ))}
      </View>

      {question.explanation ? (
        <View className="flex-row gap-2.5 rounded-2xl bg-primary-50 p-3.5">
          <Icon name="bulb-outline" size={18} color={colors.primary[700]} />
          <Text className="flex-1 text-sm leading-5 text-ink-700">
            {question.explanation}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
