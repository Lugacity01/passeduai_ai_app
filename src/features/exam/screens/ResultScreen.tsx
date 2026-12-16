import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GrowBar } from "@/components/motion/GrowBar";
import { Stagger } from "@/components/motion/Stagger";
import {
  Button,
  ErrorBanner,
  Icon,
  QueryState,
  SegmentedControl,
  Text,
} from "@/components/ui";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { colors, gradients } from "@/theme";

import { ReviewCard } from "../components/ReviewCard";
import { ScoreRing } from "../components/ScoreRing";
import { useAttempt, useStartExam } from "../exam.service";
import type { AttemptDetail } from "../exam.types";
import { EXAM_TYPE_LABEL, formatTaken, scoreTone } from "../grading";

type Filter = "all" | "wrong" | "correct";

const BAR_COLOR = {
  success: "bg-success-500",
  warning: "bg-warning-500",
  danger: "bg-danger-500",
} as const;

function headline(percentage: number) {
  if (percentage >= 80) return "Excellent work!";
  if (percentage >= 60) return "Good job, keep it up";
  if (percentage >= 40) return "Getting there";
  return "Keep practising";
}

function close() {
  if (router.canGoBack()) router.back();
  else router.replace("/practice");
}

function Header({ attempt }: { attempt: AttemptDetail }) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={gradients.brand}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ paddingTop: insets.top + 8, paddingBottom: 28 }}
    >
      <View className="w-full max-w-md self-center px-5">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close results"
          hitSlop={8}
          onPress={close}
          className="h-10 w-10 items-center justify-center rounded-full bg-white/10"
        >
          <Icon name="close" size={20} color={colors.white} />
        </Pressable>

        <View className="mt-2 items-center gap-3">
          <ScoreRing percentage={attempt.percentage} />
          <View className="items-center gap-1">
            <Text
              weight="extrabold"
              className="text-2xl tracking-tight text-white"
            >
              {headline(attempt.percentage)}
            </Text>
            <Text className="text-sm text-white/70">
              {attempt.correct} of {attempt.total} correct
            </Text>
          </View>
          <View className="mt-1 flex-row gap-2">
            {[
              {
                icon: "document-text-outline" as const,
                label: EXAM_TYPE_LABEL[attempt.examType],
              },
              {
                icon: "time-outline" as const,
                label: formatTaken(attempt.durationSeconds),
              },
            ].map((chip) => (
              <View
                key={chip.label}
                className="flex-row items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5"
              >
                <Icon name={chip.icon} size={14} color={colors.accent[300]} />
                <Text weight="semibold" className="text-xs text-white">
                  {chip.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

function SubjectBreakdown({ attempt }: { attempt: AttemptDetail }) {
  if (attempt.bySubject.length === 0) return null;

  return (
    <View className="gap-4 rounded-3xl border border-ink-100 bg-white p-5">
      <Text weight="bold" className="text-base">
        By subject
      </Text>
      {attempt.bySubject.map((score, index) => {
        const percentage = Math.round((score.correct / score.total) * 100);
        return (
          <View key={score.subject} className="gap-2">
            <View className="flex-row items-center justify-between">
              <Text
                weight="semibold"
                className="flex-1 text-sm"
                numberOfLines={1}
              >
                {score.subject}
              </Text>
              <Text weight="bold" className="text-sm text-ink-600">
                {score.correct}/{score.total}
              </Text>
            </View>
            <View className="h-2 overflow-hidden rounded-full bg-ink-100">
              <GrowBar
                percent={percentage}
                delay={400 + index * 80}
                className={cn(
                  "h-full rounded-full",
                  BAR_COLOR[scoreTone(percentage)],
                )}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function ResultScreen() {
  const { attemptId = "" } = useLocalSearchParams<{ attemptId: string }>();
  const attempt = useAttempt(attemptId);
  const again = useStartExam({ replace: true });
  const [filter, setFilter] = useState<Filter>("all");
  const insets = useSafeAreaInsets();

  const items = useMemo(() => {
    const all = (attempt.data?.items ?? []).map((item, index) => ({
      item,
      number: index + 1,
    }));
    if (filter === "all") return all;
    return all.filter(({ item }) =>
      filter === "correct" ? item.isCorrect : !item.isCorrect,
    );
  }, [attempt.data, filter]);

  if (!attempt.data) {
    return (
      <View
        className="flex-1 justify-center bg-ink-50 px-5"
        style={{ paddingTop: insets.top }}
      >
        <StatusBar style="dark" />
        <QueryState
          isLoading={attempt.isPending}
          error={attempt.error}
          onRetry={() => attempt.refetch()}
          loadingLabel="Loading your results"
        />
        <Button label="Back to practice" variant="ghost" onPress={close} />
      </View>
    );
  }

  const data = attempt.data;
  const wrongCount = data.total - data.correct;

  return (
    <View className="flex-1 bg-ink-50">
      <StatusBar style="light" />
      <FlatList
        data={items}
        keyExtractor={({ item }) => item.question.id}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={
          <View>
            <Header attempt={data} />
            <View className="w-full max-w-md gap-6 self-center px-5 pt-6">
              <Stagger delay={250}>
                <View className="gap-3">
                  <ErrorBanner
                    message={again.error ? getErrorMessage(again.error) : null}
                  />
                  <View className="flex-row gap-3">
                    <Button
                      label="Try again"
                      leftIcon="refresh"
                      size="md"
                      loading={again.isPending}
                      onPress={() =>
                        again.mutate({
                          subjects: data.subjects,
                          examType: data.examType,
                        })
                      }
                      className="flex-1"
                    />
                    <Button
                      label="Done"
                      variant="outline"
                      size="md"
                      onPress={close}
                      className="flex-1"
                    />
                  </View>
                </View>

                {data.bySubject.length > 0 ? (
                  <SubjectBreakdown attempt={data} />
                ) : null}

                <View className="gap-3">
                  <Text weight="bold" className="text-base">
                    Review answers
                  </Text>
                  <SegmentedControl
                    options={[
                      { value: "all", label: `All (${data.total})` },
                      { value: "wrong", label: `Wrong (${wrongCount})` },
                      { value: "correct", label: `Right (${data.correct})` },
                    ]}
                    value={filter}
                    onChange={setFilter}
                  />
                </View>
              </Stagger>
            </View>
          </View>
        }
        renderItem={({ item: { item, number }, index }) => (
          <Animated.View
            // Only the first few cards are on screen; don't delay the rest.
            entering={FadeInDown.duration(350).delay(Math.min(index, 4) * 60)}
            className="w-full max-w-md self-center px-5 pt-3"
          >
            <ReviewCard item={item} number={number} />
          </Animated.View>
        )}
        ListEmptyComponent={
          <View className="w-full max-w-md self-center px-5 pt-3">
            <Text className="py-8 text-center text-sm text-ink-500">
              {filter === "wrong"
                ? "No wrong answers. Nice!"
                : "No correct answers this time."}
            </Text>
          </View>
        }
      />
    </View>
  );
}
