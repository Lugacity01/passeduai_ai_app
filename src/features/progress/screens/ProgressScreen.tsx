import { router } from "expo-router";
import { useMemo } from "react";
import { View } from "react-native";

import { Stagger } from "@/components/motion/Stagger";
import { SectionHeader, TabScreen } from "@/components/layout/TabScreen";
import {
  Button,
  ErrorBanner,
  Icon,
  QueryState,
  Text,
  type IconName,
} from "@/components/ui";
import { useAuth, type User } from "@/features/auth";
import { useAttempts, useStartExam } from "@/features/exam/exam.service";
import { getErrorMessage } from "@/lib/api";
import { colors } from "@/theme";

import { ScoreTrendChart } from "../components/ScoreTrendChart";
import { SubjectAccuracy } from "../components/SubjectAccuracy";
import {
  computeProgress,
  subjectLevel,
  type SubjectStat,
} from "../progress.stats";

function StatTile({
  icon,
  label,
  value,
  note,
}: {
  icon: IconName;
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}: ${value}${note ? `, ${note}` : ""}`}
      className="grow basis-[40%] gap-3 rounded-3xl border border-ink-100 bg-white p-4"
    >
      <View className="h-9 w-9 items-center justify-center rounded-xl bg-primary-50">
        <Icon name={icon} size={18} color={colors.primary[700]} />
      </View>
      <View className="gap-0.5">
        <Text weight="extrabold" className="text-[24px] leading-[30px]">
          {value}
        </Text>
        <Text weight="semibold" className="text-xs text-ink-500">
          {label}
        </Text>
        {note ? <Text className="text-xs text-ink-400">{note}</Text> : null}
      </View>
    </View>
  );
}

function FocusCard({ subject }: { subject: SubjectStat }) {
  const start = useStartExam();

  return (
    <View className="gap-4 rounded-3xl bg-primary-900 p-5">
      <View className="flex-row items-center gap-2">
        <Icon name="locate" size={16} color={colors.accent[300]} />
        <Text
          weight="bold"
          className="text-xs uppercase tracking-[1.5px] text-accent-300"
        >
          Focus next
        </Text>
      </View>
      <View className="gap-1">
        <Text weight="extrabold" className="text-xl text-white">
          {subject.subject}
        </Text>
        <Text className="text-sm leading-5 text-white/70">
          You&apos;re getting {subject.accuracy}% right here. A short practice
          round with explanations is the quickest way up.
        </Text>
      </View>
      <ErrorBanner
        message={start.error ? getErrorMessage(start.error) : null}
      />
      <Button
        label={`Practise ${subject.subject}`}
        variant="light"
        size="md"
        rightIcon="arrow-forward"
        loading={start.isPending}
        onPress={() =>
          start.mutate({ subjects: [subject.subject], examType: "practice" })
        }
        className="self-start"
      />
    </View>
  );
}

function EmptyProgress() {
  return (
    <View className="items-center gap-4 rounded-3xl border border-ink-100 bg-white px-6 py-10">
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-primary-50">
        <Icon name="stats-chart" size={26} color={colors.primary[700]} />
      </View>
      <View className="items-center gap-1">
        <Text weight="bold" className="text-base">
          No exams yet
        </Text>
        <Text className="text-center text-sm leading-5 text-ink-500">
          Finish a practice or mock exam and your scores, streak and weak
          subjects show up here.
        </Text>
      </View>
      <Button
        label="Start practising"
        size="md"
        rightIcon="arrow-forward"
        onPress={() => router.navigate("/practice")}
      />
    </View>
  );
}

function ProgressContent({ user }: { user: User }) {
  const attempts = useAttempts(user);
  const stats = useMemo(
    () => computeProgress(attempts.data ?? []),
    [attempts.data],
  );

  if (!attempts.isSuccess) {
    return (
      <QueryState
        isLoading={attempts.isPending}
        error={attempts.error}
        onRetry={() => attempts.refetch()}
        loadingLabel="Loading your progress"
      />
    );
  }

  if (stats.exams === 0) return <EmptyProgress />;

  const weakest = stats.subjects[0];
  const focus =
    weakest && subjectLevel(weakest.accuracy) !== "strong" ? weakest : null;

  return (
    <View className="gap-6">
      <Stagger delay={120}>
        <View className="flex-row flex-wrap gap-3">
          <StatTile
            icon="checkmark-done"
            label="Average score"
            value={`${stats.accuracy}%`}
            note={`Best ${stats.best}%`}
          />
          <StatTile
            icon="flame"
            label="Day streak"
            value={String(stats.streakDays)}
            note={`${stats.examsThisWeek} ${stats.examsThisWeek === 1 ? "exam" : "exams"} this week`}
          />
          <StatTile
            icon="document-text"
            label="Exams taken"
            value={String(stats.exams)}
          />
          <StatTile
            icon="help-circle"
            label="Questions answered"
            value={String(stats.questions)}
          />
        </View>

        {focus ? <FocusCard subject={focus} /> : null}

        <View>
          <SectionHeader title="Score trend" />
          <ScoreTrendChart points={stats.trend} />
        </View>

        <View>
          <SectionHeader title="By subject" />
          {stats.subjects.length > 0 ? (
            <SubjectAccuracy subjects={stats.subjects} />
          ) : (
            <Text className="text-sm text-ink-500">
              Subject scores show up after your next exam.
            </Text>
          )}
        </View>
      </Stagger>
    </View>
  );
}

export function ProgressScreen() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <TabScreen title="Progress" subtitle="How your practice is going.">
      <ProgressContent user={user} />
    </TabScreen>
  );
}
