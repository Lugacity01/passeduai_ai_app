import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Redirect, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  BackHandler,
  Pressable,
  ScrollView,
  View,
  type ScrollViewInstance,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BottomSheet,
  Button,
  Dialog,
  Icon,
  Text,
  type IconName,
} from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useNow } from "@/hooks/useNow";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { successHaptic } from "@/lib/haptics";
import { colors } from "@/theme";

import { OptionRow, revealedState } from "../components/OptionRow";
import { QuestionGrid } from "../components/QuestionGrid";
import {
  attemptKey,
  attemptsKey,
  examBackend,
  examSession,
} from "../exam.service";
import type { AnswerSheet, Exam } from "../exam.types";
import { EXAM_TYPE_LABEL, formatClock } from "../grading";

type Overlay = "grid" | "submit" | "quit" | null;

/** Turns red in the last five minutes. */
const LOW_TIME_SECONDS = 5 * 60;

export function ExamScreen() {
  const exam = examSession.get();
  // A reload (web) or a finished exam leaves nothing to sit.
  if (!exam) return <Redirect href="/practice" />;
  return <ExamRunner exam={exam} />;
}

function ExamRunner({ exam }: { exam: Exam }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollViewInstance>(null);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerSheet>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [startedAt] = useState(() => Date.now());

  const submit = useMutation({
    mutationFn: (elapsedSeconds: number) =>
      examBackend.submit(user!, exam, answers, elapsedSeconds),
    onSuccess: (detail) => {
      queryClient.setQueryData(attemptKey(detail.attemptId), detail);
      void queryClient.invalidateQueries({ queryKey: attemptsKey(user!.id) });
      examSession.clear();
      successHaptic();
      router.replace({
        pathname: "/exam/[attemptId]",
        params: { attemptId: detail.attemptId },
      });
    },
  });

  const finished = submit.isPending || submit.isSuccess;
  const now = useNow(1000, !finished);
  const elapsed = Math.floor((now - startedAt) / 1000);
  const limit = exam.durationSeconds;
  const remaining = limit === null ? null : Math.max(limit - elapsed, 0);
  const timeTaken = limit === null ? elapsed : Math.min(elapsed, limit);

  // Out of time: submit whatever has been answered.
  const timeUp = remaining === 0;
  const { mutate, isIdle } = submit;
  useEffect(() => {
    if (timeUp && isIdle) mutate(limit ?? 0);
  }, [timeUp, isIdle, mutate, limit]);

  // Android back asks before leaving instead of dropping the exam.
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setOverlay((current) => (current ? null : "quit"));
        return true;
      },
    );
    return () => subscription.remove();
  }, []);

  const question = exam.questions[index];
  const total = exam.questions.length;
  const userAnswer = answers[question.id] ?? null;
  const practice = exam.examType === "practice";
  // Practice mode reveals the answer as soon as the student picks one.
  const revealed = practice && userAnswer !== null;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = Object.values(flags).filter(Boolean).length;

  const goTo = (next: number) => {
    setIndex(Math.min(Math.max(next, 0), total - 1));
    setOverlay(null);
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const choose = (key: string) => {
    if (revealed) return;
    setAnswers((current) => ({ ...current, [question.id]: key }));
  };

  const toggleFlag = () =>
    setFlags((current) => ({
      ...current,
      [question.id]: !current[question.id],
    }));

  const quit = () => {
    examSession.clear();
    router.back();
  };

  return (
    <View className="flex-1 bg-ink-50">
      <StatusBar style="dark" />

      {/* Top bar: leave, position, timer. */}
      <View
        className="border-b border-ink-100 bg-white px-4 pb-3"
        style={{ paddingTop: insets.top + 8 }}
      >
        <View className="w-full max-w-md flex-row items-center gap-3 self-center">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Leave exam"
            hitSlop={8}
            onPress={() => setOverlay("quit")}
            className="h-10 w-10 items-center justify-center rounded-full bg-ink-100"
          >
            <Icon name="close" size={20} color={colors.ink[700]} />
          </Pressable>
          <View className="flex-1">
            <Text weight="semibold" className="text-xs text-ink-500">
              {EXAM_TYPE_LABEL[exam.examType]}
            </Text>
            <Text weight="bold" className="text-[15px]">
              Question {index + 1} of {total}
            </Text>
          </View>
          <View
            accessibilityLabel={
              remaining === null
                ? `Time spent ${formatClock(elapsed)}`
                : `Time left ${formatClock(remaining)}`
            }
            className={cn(
              "flex-row items-center gap-1.5 rounded-full px-3 py-2",
              remaining !== null && remaining <= LOW_TIME_SECONDS
                ? "bg-danger-50"
                : "bg-primary-50",
            )}
          >
            <Icon
              name={remaining === null ? "stopwatch-outline" : "timer-outline"}
              size={16}
              color={
                remaining !== null && remaining <= LOW_TIME_SECONDS
                  ? colors.danger[600]
                  : colors.primary[700]
              }
            />
            <Text
              weight="bold"
              className={cn(
                "text-sm",
                remaining !== null && remaining <= LOW_TIME_SECONDS
                  ? "text-danger-700"
                  : "text-primary-800",
              )}
            >
              {formatClock(remaining ?? elapsed)}
            </Text>
          </View>
        </View>

        <View className="mt-3 h-1.5 w-full max-w-md self-center overflow-hidden rounded-full bg-ink-100">
          <View
            className="h-full rounded-full bg-primary-600"
            style={{ width: `${(answeredCount / total) * 100}%` }}
          />
        </View>

        {/* Subject tabs, as on the JAMB CBT screen. */}
        {exam.subjects.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mt-3 w-full max-w-md self-center"
            contentContainerStyle={{ gap: 8 }}
          >
            {exam.subjects.map((subject) => {
              const first = exam.questions.findIndex(
                (item) => item.subject === subject,
              );
              if (first < 0) return null;
              const active = question.subject === subject;
              return (
                <Pressable
                  key={subject}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={subject}
                  onPress={() => goTo(first)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5",
                    active ? "bg-primary-700" : "bg-ink-100",
                  )}
                >
                  <Text
                    weight="semibold"
                    className={cn(
                      "text-xs",
                      active ? "text-white" : "text-ink-600",
                    )}
                  >
                    {subject}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : null}
      </View>

      {/* The question. */}
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
      >
        <Animated.View
          key={question.id}
          entering={FadeIn.duration(200)}
          className="w-full max-w-md gap-5 self-center"
        >
          <View className="gap-2">
            <View className="flex-row items-center justify-between">
              <Text
                weight="bold"
                className="text-xs uppercase tracking-[1px] text-primary-600"
              >
                {question.subject}
              </Text>
              {flags[question.id] ? (
                <View className="flex-row items-center gap-1">
                  <Icon name="flag" size={12} color={colors.warning[700]} />
                  <Text weight="bold" className="text-xs text-warning-700">
                    Flagged
                  </Text>
                </View>
              ) : null}
            </View>
            <Text weight="semibold" className="text-[17px] leading-[26px]">
              {question.text}
            </Text>
          </View>

          <View accessibilityRole="radiogroup" className="gap-2.5">
            {question.options.map((option) => (
              <OptionRow
                key={option.key}
                option={option}
                state={
                  revealed
                    ? revealedState(
                        option.key,
                        question.correctAnswer,
                        userAnswer,
                      )
                    : option.key === userAnswer
                      ? "chosen"
                      : "idle"
                }
                disabled={revealed || finished}
                onPress={() => choose(option.key)}
              />
            ))}
          </View>

          {revealed ? (
            <Animated.View
              entering={FadeIn.duration(250)}
              className={cn(
                "gap-1.5 rounded-2xl p-4",
                userAnswer === question.correctAnswer
                  ? "bg-success-50"
                  : "bg-danger-50",
              )}
            >
              <Text
                weight="bold"
                className={cn(
                  "text-sm",
                  userAnswer === question.correctAnswer
                    ? "text-success-700"
                    : "text-danger-700",
                )}
              >
                {userAnswer === question.correctAnswer
                  ? "Correct!"
                  : `Not quite. The answer is ${question.correctAnswer.toUpperCase()}.`}
              </Text>
              {question.explanation ? (
                <Text className="text-sm leading-5 text-ink-700">
                  {question.explanation}
                </Text>
              ) : null}
            </Animated.View>
          ) : null}
        </Animated.View>
      </ScrollView>

      {/* Bottom bar: previous, flag, grid, next or submit. */}
      <View
        className="border-t border-ink-100 bg-white px-4 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <View className="w-full max-w-md flex-row items-center gap-2 self-center">
          <BarButton
            icon="chevron-back"
            label="Previous question"
            disabled={index === 0}
            onPress={() => goTo(index - 1)}
          />
          <BarButton
            icon={flags[question.id] ? "flag" : "flag-outline"}
            label={flags[question.id] ? "Remove flag" : "Flag question"}
            active={flags[question.id]}
            onPress={toggleFlag}
          />
          <BarButton
            icon="grid-outline"
            label="All questions"
            onPress={() => setOverlay("grid")}
          />
          {index < total - 1 ? (
            <Button
              label="Next"
              size="md"
              rightIcon="chevron-forward"
              onPress={() => goTo(index + 1)}
              className="flex-1"
            />
          ) : (
            <Button
              label="Submit"
              size="md"
              rightIcon="checkmark-done"
              onPress={() => setOverlay("submit")}
              className="flex-1"
            />
          )}
        </View>
      </View>

      <BottomSheet
        visible={overlay === "grid" && !timeUp}
        title={`${answeredCount} of ${total} answered`}
        onClose={() => setOverlay(null)}
        footer={
          <Button
            label="Submit exam"
            size="md"
            onPress={() => setOverlay("submit")}
          />
        }
      >
        <QuestionGrid
          questions={exam.questions}
          subjects={exam.subjects}
          answers={answers}
          flags={flags}
          current={index}
          onSelect={goTo}
        />
      </BottomSheet>

      <Dialog
        visible={overlay === "submit" && !timeUp}
        icon="checkmark-done"
        title="Submit your exam?"
        message={
          answeredCount < total
            ? `You've answered ${answeredCount} of ${total} questions. Unanswered questions are marked wrong.`
            : "You've answered every question. You can't change answers after submitting."
        }
        confirmLabel="Submit"
        onConfirm={() => submit.mutate(timeTaken)}
        cancelLabel="Keep going"
        onCancel={() => setOverlay(null)}
        loading={submit.isPending}
      >
        {flaggedCount > 0 ? (
          <View className="flex-row items-center gap-2 rounded-xl bg-warning-50 p-3">
            <Icon name="flag" size={14} color={colors.warning[700]} />
            <Text weight="semibold" className="flex-1 text-xs text-warning-700">
              {flaggedCount} flagged{" "}
              {flaggedCount === 1 ? "question" : "questions"} to look at again
            </Text>
          </View>
        ) : null}
        {submit.error ? (
          <Text className="text-sm text-danger-700">
            {getErrorMessage(submit.error)}
          </Text>
        ) : null}
      </Dialog>

      <Dialog
        visible={overlay === "quit" && !timeUp}
        tone="danger"
        icon="exit-outline"
        title="Leave this exam?"
        message="Your answers won't be saved and this attempt won't count."
        confirmLabel="Leave exam"
        onConfirm={quit}
        cancelLabel="Stay"
        onCancel={() => setOverlay(null)}
      />

      <Dialog
        visible={timeUp}
        icon="alarm-outline"
        title="Time's up"
        message={
          submit.error
            ? getErrorMessage(submit.error)
            : "We're submitting your answers now."
        }
        confirmLabel={submit.error ? "Try again" : "Submitting"}
        loading={submit.isPending}
        onConfirm={() => submit.mutate(limit ?? 0)}
      />
    </View>
  );
}

function BarButton({
  icon,
  label,
  onPress,
  disabled = false,
  active = false,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn(
        "h-12 w-12 items-center justify-center rounded-xl",
        active ? "bg-warning-50" : "bg-ink-100 active:bg-ink-200",
        disabled && "opacity-40",
      )}
    >
      <Icon
        name={icon}
        size={20}
        color={active ? colors.warning[700] : colors.ink[700]}
      />
    </Pressable>
  );
}
