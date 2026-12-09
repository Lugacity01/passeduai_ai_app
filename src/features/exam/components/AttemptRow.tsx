import { router } from "expo-router";
import { Pressable, View } from "react-native";

import { Icon, Text } from "@/components/ui";
import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import type { AttemptSummary } from "../exam.types";
import { EXAM_TYPE_LABEL, formatTaken, scoreTone } from "../grading";

const TONE_STYLES = {
  success: "bg-success-50 text-success-700",
  warning: "bg-warning-50 text-warning-700",
  danger: "bg-danger-50 text-danger-700",
} as const;

function formatDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** One past exam in a list; opens its results. */
export function AttemptRow({ attempt }: { attempt: AttemptSummary }) {
  const tone = TONE_STYLES[scoreTone(attempt.percentage)];
  const subjects =
    attempt.subjects.length === 1
      ? attempt.subjects[0]
      : `${attempt.subjects.length} subjects`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${EXAM_TYPE_LABEL[attempt.examType]}, ${attempt.percentage}%, ${formatDate(attempt.submittedAt)}`}
      onPress={() =>
        router.push({
          pathname: "/exam/[attemptId]",
          params: { attemptId: attempt.attemptId },
        })
      }
      className="flex-row items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3.5 active:bg-ink-50"
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
        <Icon
          name={attempt.examType === "mock" ? "timer" : "document-text"}
          size={20}
          color={colors.primary[700]}
        />
      </View>
      <View className="flex-1 gap-0.5">
        <Text weight="bold" className="text-[15px]">
          {EXAM_TYPE_LABEL[attempt.examType]}
        </Text>
        <Text numberOfLines={1} className="text-xs text-ink-500">
          {subjects} · {attempt.correct}/{attempt.total} ·{" "}
          {formatTaken(attempt.durationSeconds)} ·{" "}
          {formatDate(attempt.submittedAt)}
        </Text>
      </View>
      <View className={cn("rounded-full px-2.5 py-1", tone.split(" ")[0])}>
        <Text weight="extrabold" className={cn("text-sm", tone.split(" ")[1])}>
          {attempt.percentage}%
        </Text>
      </View>
    </Pressable>
  );
}
