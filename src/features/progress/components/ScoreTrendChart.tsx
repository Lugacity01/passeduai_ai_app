import { useState } from "react";
import { Pressable, View } from "react-native";

import { GrowBar } from "@/components/motion/GrowBar";
import { Text } from "@/components/ui";
import { EXAM_TYPE_LABEL } from "@/features/exam/grading";
import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";

import type { TrendPoint } from "../progress.stats";

const PLOT_HEIGHT = 132;
const GRID = [100, 50, 0];

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
}

/**
 * Score per exam, oldest to newest. Tap a bar to read it; the latest is
 * selected to start with.
 */
export function ScoreTrendChart({ points }: { points: TrendPoint[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected =
    points.find((point) => point.attemptId === selectedId) ?? points.at(-1);

  return (
    <View className="gap-4 rounded-3xl border border-ink-100 bg-white p-5">
      <View className="gap-0.5">
        <Text weight="semibold" className="text-xs text-ink-500">
          {selected
            ? `${EXAM_TYPE_LABEL[selected.examType]} · ${shortDate(selected.submittedAt)}`
            : "No exams yet"}
        </Text>
        <Text weight="extrabold" className="text-[28px] leading-[34px]">
          {selected ? `${selected.percentage}%` : "–"}
        </Text>
      </View>

      <View className="flex-row gap-2">
        {/* Y axis labels, kept quiet. */}
        <View style={{ height: PLOT_HEIGHT }} className="justify-between">
          {GRID.map((value) => (
            <Text
              key={value}
              className="-my-1.5 text-[10px] leading-3 text-ink-400"
            >
              {value}
            </Text>
          ))}
        </View>

        <View className="flex-1" style={{ height: PLOT_HEIGHT }}>
          {GRID.map((value) => (
            <View
              key={value}
              className="absolute left-0 right-0 h-px bg-ink-100"
              style={{ top: PLOT_HEIGHT * (1 - value / 100) }}
            />
          ))}

          <View className="flex-1 flex-row items-end">
            {points.map((point, index) => {
              const active = point.attemptId === selected?.attemptId;
              return (
                <Pressable
                  key={point.attemptId}
                  accessibilityRole="button"
                  accessibilityLabel={`${EXAM_TYPE_LABEL[point.examType]}, ${shortDate(point.submittedAt)}, ${point.percentage}%`}
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    selectionHaptic();
                    setSelectedId(point.attemptId);
                  }}
                  // The whole column is the hit target, not just the bar.
                  className="h-full flex-1 items-center justify-end px-[3px]"
                >
                  <GrowBar
                    vertical
                    percent={point.percentage}
                    delay={200 + index * 60}
                    className={cn(
                      "w-full max-w-[22px] rounded-t",
                      active ? "bg-primary-700" : "bg-primary-200",
                    )}
                    style={{ minHeight: 2 }}
                  />
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>

      <Text className="text-xs text-ink-500">
        Your last {points.length} {points.length === 1 ? "exam" : "exams"},
        oldest on the left. Tap a bar for its score.
      </Text>
    </View>
  );
}
