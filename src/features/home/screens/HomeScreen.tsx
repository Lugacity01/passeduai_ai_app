import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ActivityIndicator, Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { GrowBar } from "@/components/motion/GrowBar";
import { SectionHeader, TabScreen } from "@/components/layout/TabScreen";
import { Button, Icon, QueryState, Text, type IconName } from "@/components/ui";
import { useAuth, type User } from "@/features/auth";
import { editSubjectsHref } from "@/features/student/editRoutes";
import {
  firstName,
  getAcademicProfile,
  greeting,
  initials,
  prepLabel,
  subjectIcon,
  useStudentSubjects,
} from "@/features/student/student";
import { cn } from "@/lib/cn";
import { colors, gradients } from "@/theme";

function Header({ user }: { user: User }) {
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={() => router.navigate("/profile")}
        className="h-12 w-12 items-center justify-center rounded-full bg-primary-700"
      >
        <Text weight="bold" className="text-base text-white">
          {initials(user.fullName)}
        </Text>
      </Pressable>
      <View className="flex-1">
        <Text className="text-sm text-ink-500">{greeting()}</Text>
        <Text weight="extrabold" className="text-xl tracking-tight">
          {firstName(user)} 👋
        </Text>
      </View>
      <View
        accessibilityLabel={`${user.aiCredits ?? 0} AI credits`}
        className="flex-row items-center gap-1.5 rounded-full border border-primary-100 bg-white px-3 py-2"
      >
        <Icon name="sparkles" size={14} color={colors.accent[500]} />
        <Text weight="bold" className="text-sm text-primary-800">
          {user.aiCredits ?? 0}
        </Text>
      </View>
    </View>
  );
}

function PracticeHero({ user }: { user: User }) {
  const profile = getAcademicProfile(user);
  const eyebrow = profile
    ? `Post-UTME · ${profile.targetInstitution}`
    : `${prepLabel(user)} prep`;

  return (
    <View className="overflow-hidden rounded-3xl">
      <LinearGradient
        colors={gradients.brand}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 22 }}
      >
        <View className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/10" />
        <View className="absolute -bottom-16 right-16 h-32 w-32 rounded-full bg-accent-400/15" />
        <Text
          weight="bold"
          numberOfLines={1}
          className="text-xs uppercase tracking-[1.5px] text-accent-300"
        >
          {eyebrow}
        </Text>
        <Text
          weight="extrabold"
          className="mt-2 text-[24px] leading-[30px] tracking-tight text-white"
        >
          Ready for today&apos;s practice?
        </Text>
        <Text className="mt-2 text-sm leading-5 text-white/70">
          Timed CBT exams in your subjects, with AI explanations for every
          question you miss.
        </Text>
        <Button
          label="Start practice"
          variant="light"
          size="md"
          rightIcon="arrow-forward"
          onPress={() => router.navigate("/practice")}
          className="mt-5 self-start"
        />
      </LinearGradient>
    </View>
  );
}

function AggregateCard({ user }: { user: User }) {
  const profile = getAcademicProfile(user);
  if (!profile) return null;

  const aggregate = profile.projectedAggregate;
  const label = profile.competitiveness?.toLowerCase() ?? "";
  const weak = label.includes("not") || label.includes("low");

  return (
    <View className="gap-4 rounded-3xl border border-ink-100 bg-white p-5">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 gap-0.5">
          <Text weight="semibold" className="text-xs text-ink-500">
            Projected aggregate
          </Text>
          <View className="flex-row items-end gap-1">
            <Text weight="extrabold" className="text-[34px] leading-[40px]">
              {aggregate ?? "–"}
            </Text>
            <Text weight="semibold" className="mb-1.5 text-sm text-ink-400">
              / 100
            </Text>
          </View>
        </View>
        {profile.competitiveness ? (
          <View
            className={cn(
              "flex-row items-center gap-1 rounded-full px-3 py-1.5",
              weak ? "bg-warning-50" : "bg-success-50",
            )}
          >
            <Icon
              name={weak ? "alert-circle" : "trending-up"}
              size={14}
              color={weak ? colors.warning[700] : colors.success[600]}
            />
            <Text
              weight="bold"
              className={cn(
                "text-xs",
                weak ? "text-warning-700" : "text-success-700",
              )}
            >
              {profile.competitiveness}
            </Text>
          </View>
        ) : null}
      </View>

      {typeof aggregate === "number" ? (
        <View className="h-2 overflow-hidden rounded-full bg-ink-100">
          <GrowBar
            percent={aggregate}
            delay={250}
            className="h-full rounded-full bg-primary-600"
          />
        </View>
      ) : null}

      <View className="flex-row gap-3">
        <View className="flex-1 rounded-2xl bg-ink-50 p-3">
          <Text className="text-xs text-ink-500">Target</Text>
          <Text weight="bold" numberOfLines={2} className="text-sm">
            {profile.targetCourse}
          </Text>
        </View>
        <View className="rounded-2xl bg-ink-50 p-3">
          <Text className="text-xs text-ink-500">UTME score</Text>
          <Text weight="bold" className="text-sm">
            {profile.jambScore} / 400
          </Text>
        </View>
      </View>
    </View>
  );
}

function SubjectsSection({ user }: { user: User }) {
  const subjects = useStudentSubjects(user);

  return (
    <View>
      <SectionHeader
        title="Your subjects"
        action={
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => router.push(editSubjectsHref(user))}
          >
            <Text weight="bold" className="text-sm text-primary-700">
              Edit
            </Text>
          </Pressable>
        }
      />

      {subjects.isLoading ? (
        <View className="items-center rounded-3xl bg-white py-8">
          <ActivityIndicator color={colors.primary[700]} />
        </View>
      ) : (
        <QueryState
          isLoading={false}
          error={subjects.error}
          onRetry={subjects.refetch}
          isEmpty={!subjects.error && subjects.names.length === 0}
          emptyLabel="You haven't picked your subjects yet."
        />
      )}

      <View className="flex-row flex-wrap gap-3">
        {subjects.names.map((name, index) => (
          <Animated.View
            key={name}
            entering={FadeInDown.duration(300).delay(index * 60)}
            className="grow basis-[40%] flex-row items-center gap-3 rounded-2xl border border-ink-100 bg-white p-3.5"
          >
            <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
              <Icon
                name={subjectIcon(name)}
                size={19}
                color={colors.primary[700]}
              />
            </View>
            <Text
              weight="semibold"
              numberOfLines={2}
              className="flex-1 text-[13px] leading-[18px]"
            >
              {name}
            </Text>
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

function ExploreTile({
  icon,
  title,
  body,
  href,
  soon = false,
}: {
  icon: IconName;
  title: string;
  body: string;
  href: "/tutor" | "/progress";
  soon?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={() => router.navigate(href)}
      className="flex-1 gap-3 rounded-3xl border border-ink-100 bg-white p-4 active:bg-ink-50"
    >
      <View className="flex-row items-center justify-between">
        <View className="h-10 w-10 items-center justify-center rounded-xl bg-accent-100">
          <Icon name={icon} size={20} color={colors.primary[700]} />
        </View>
        {soon ? (
          <View className="rounded-full bg-ink-100 px-2 py-0.5">
            <Text weight="bold" className="text-[10px] uppercase text-ink-500">
              Soon
            </Text>
          </View>
        ) : null}
      </View>
      <View className="gap-0.5">
        <Text weight="bold" className="text-[15px]">
          {title}
        </Text>
        <Text className="text-xs leading-[17px] text-ink-500">{body}</Text>
      </View>
    </Pressable>
  );
}

export function HomeScreen() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <TabScreen>
      <Header user={user} />
      <PracticeHero user={user} />
      {/* Only Post-UTME students have one; skip the empty slot otherwise. */}
      {getAcademicProfile(user) ? <AggregateCard user={user} /> : null}
      <SubjectsSection user={user} />
      <View>
        <SectionHeader title="Explore" />
        <View className="flex-row gap-3">
          <ExploreTile
            icon="sparkles"
            title="AI Tutor"
            body="Ask anything and get it explained"
            href="/tutor"
            soon
          />
          <ExploreTile
            icon="stats-chart"
            title="Progress"
            body="See your strong and weak topics"
            href="/progress"
          />
        </View>
      </View>
    </TabScreen>
  );
}
