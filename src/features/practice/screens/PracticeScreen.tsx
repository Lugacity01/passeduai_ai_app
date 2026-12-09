import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";

import { SectionHeader, TabScreen } from "@/components/layout/TabScreen";
import {
  Button,
  Chip,
  ErrorBanner,
  OptionCard,
  QueryState,
  Text,
} from "@/components/ui";
import { useAuth, type User } from "@/features/auth";
import { AttemptRow } from "@/features/exam/components/AttemptRow";
import { useAttempts, useStartExam } from "@/features/exam/exam.service";
import type { ExamType } from "@/features/exam/exam.types";
import { editSubjectsHref } from "@/features/student/editRoutes";
import { useStudentSubjects } from "@/features/student/student";
import { getErrorMessage } from "@/lib/api";
import { colors } from "@/theme";

const MODES: { value: ExamType; title: string; description: string }[] = [
  {
    value: "practice",
    title: "Practice",
    description:
      "No time limit. See the answer and explanation after each question.",
  },
  {
    value: "mock",
    title: "Mock exam",
    description: "All your subjects, timed like JAMB. Results at the end.",
  },
];

function SubjectPicker({
  user,
  mode,
  selected,
  onToggle,
}: {
  user: User;
  mode: ExamType;
  selected: string[];
  onToggle: (subject: string) => void;
}) {
  const subjects = useStudentSubjects(user);

  if (subjects.isLoading) {
    return (
      <View className="items-center rounded-3xl bg-white py-8">
        <ActivityIndicator color={colors.primary[700]} />
      </View>
    );
  }

  if (subjects.error || subjects.names.length === 0) {
    return (
      <View className="gap-3">
        <QueryState
          isLoading={false}
          error={subjects.error}
          onRetry={subjects.refetch}
          isEmpty={!subjects.error}
          emptyLabel="Pick your subjects first, then come back to practise."
        />
        {subjects.error ? null : (
          <Button
            label="Choose subjects"
            variant="secondary"
            size="md"
            onPress={() => router.push(editSubjectsHref(user))}
          />
        )}
      </View>
    );
  }

  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-2.5">
        {subjects.names.map((subject) => (
          <Chip
            key={subject}
            label={subject}
            multiple
            locked={mode === "mock"}
            selected={mode === "mock" || selected.includes(subject)}
            onPress={() => onToggle(subject)}
          />
        ))}
      </View>
      <Text className="text-xs leading-5 text-ink-500">
        {mode === "mock"
          ? "Mock exams cover all your subjects, as JAMB does."
          : "Pick one subject to drill, or several to mix them."}
      </Text>
    </View>
  );
}

function RecentAttempts({ user }: { user: User }) {
  const attempts = useAttempts(user);
  const list = attempts.data ?? [];

  return (
    <View>
      <SectionHeader
        title="Recent exams"
        action={
          list.length > 3 ? (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => router.push("/exam/history")}
            >
              <Text weight="bold" className="text-sm text-primary-700">
                See all
              </Text>
            </Pressable>
          ) : undefined
        }
      />
      <QueryState
        isLoading={attempts.isPending}
        error={attempts.error}
        onRetry={() => attempts.refetch()}
        loadingLabel="Loading your exams"
        isEmpty={attempts.isSuccess && list.length === 0}
        emptyLabel="Your finished exams will show up here."
      />
      <View className="gap-2.5">
        {list.slice(0, 3).map((attempt) => (
          <AttemptRow key={attempt.attemptId} attempt={attempt} />
        ))}
      </View>
    </View>
  );
}

export function PracticeScreen() {
  const { user } = useAuth();
  const subjects = useStudentSubjects(user!);
  const start = useStartExam();
  const [mode, setMode] = useState<ExamType>("practice");
  // null until the student changes it: start with every subject.
  const [picked, setPicked] = useState<string[] | null>(null);

  if (!user) return null;

  const selected =
    mode === "mock" ? subjects.names : (picked ?? subjects.names);
  const toggle = (subject: string) =>
    setPicked(
      selected.includes(subject)
        ? selected.filter((value) => value !== subject)
        : [...selected, subject],
    );

  return (
    <TabScreen title="Practice" subtitle="CBT exams in your JAMB subjects.">
      <View>
        <SectionHeader title="Choose a mode" />
        <View className="gap-3">
          {MODES.map((option) => (
            <OptionCard
              key={option.value}
              title={option.title}
              description={option.description}
              icon={option.value === "mock" ? "timer-outline" : "bulb-outline"}
              selected={mode === option.value}
              onPress={() => setMode(option.value)}
            />
          ))}
        </View>
      </View>

      <View>
        <SectionHeader title="Subjects" />
        <SubjectPicker
          user={user}
          mode={mode}
          selected={selected}
          onToggle={toggle}
        />
      </View>

      <View className="gap-3">
        <ErrorBanner
          message={start.error ? getErrorMessage(start.error) : null}
        />
        <Button
          label={
            start.isPending
              ? "Preparing your exam"
              : mode === "mock"
                ? "Start mock exam"
                : "Start practice"
          }
          rightIcon="arrow-forward"
          loading={start.isPending}
          disabled={selected.length === 0}
          onPress={() => start.mutate({ subjects: selected, examType: mode })}
        />
      </View>

      <RecentAttempts user={user} />
    </TabScreen>
  );
}
