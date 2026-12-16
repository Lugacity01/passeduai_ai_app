import { View } from "react-native";

import { GrowBar } from "@/components/motion/GrowBar";
import { Icon, Text, type IconName } from "@/components/ui";
import { cn } from "@/lib/cn";
import { colors } from "@/theme";

import {
  SUBJECT_LEVEL_LABEL,
  subjectLevel,
  type SubjectLevel,
  type SubjectStat,
} from "../progress.stats";

// Status colours always come with an icon and a text label.
const LEVEL_STYLE: Record<
  SubjectLevel,
  { bar: string; text: string; icon: IconName; iconColor: string }
> = {
  strong: {
    bar: "bg-success-500",
    text: "text-success-700",
    icon: "checkmark-circle",
    iconColor: colors.success[600],
  },
  fair: {
    bar: "bg-warning-500",
    text: "text-warning-700",
    icon: "remove-circle",
    iconColor: colors.warning[700],
  },
  weak: {
    bar: "bg-danger-500",
    text: "text-danger-700",
    icon: "alert-circle",
    iconColor: colors.danger[600],
  },
};

/** Accuracy per subject across every exam, weakest first. */
export function SubjectAccuracy({ subjects }: { subjects: SubjectStat[] }) {
  return (
    <View className="gap-5 rounded-3xl border border-ink-100 bg-white p-5">
      {subjects.map((stat, index) => {
        const level = subjectLevel(stat.accuracy);
        const style = LEVEL_STYLE[level];
        return (
          <View
            key={stat.subject}
            accessible
            accessibilityLabel={`${stat.subject}: ${stat.accuracy}% correct, ${stat.correct} of ${stat.total}. ${SUBJECT_LEVEL_LABEL[level]}.`}
            className="gap-2"
          >
            <View className="flex-row items-center gap-2">
              <Text
                weight="semibold"
                numberOfLines={1}
                className="flex-1 text-sm"
              >
                {stat.subject}
              </Text>
              <Text weight="extrabold" className="text-sm">
                {stat.accuracy}%
              </Text>
            </View>
            <View className="h-2 overflow-hidden rounded-full bg-ink-100">
              <GrowBar
                percent={Math.max(stat.accuracy, 2)}
                delay={200 + index * 80}
                className={cn("h-full rounded-full", style.bar)}
              />
            </View>
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1">
                <Icon name={style.icon} size={13} color={style.iconColor} />
                <Text weight="semibold" className={cn("text-xs", style.text)}>
                  {SUBJECT_LEVEL_LABEL[level]}
                </Text>
              </View>
              <Text className="text-xs text-ink-500">
                {stat.correct} of {stat.total} correct
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
