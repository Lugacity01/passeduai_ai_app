import { useMutation } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeIn, FadeInDown, ZoomIn } from "react-native-reanimated";

import {
  Button,
  Chip,
  ErrorBanner,
  Icon,
  OptionCard,
  StepDots,
  Text,
  TextField,
} from "@/components/ui";
import { useAuth } from "@/features/auth";
import { getAcademicProfile } from "@/features/student/student";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { UNIVERSITIES } from "@/features/auth/constants";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { successHaptic } from "@/lib/haptics";
import { colors, gradients } from "@/theme";

import { SignOutLink } from "../components/SignOutLink";
import {
  ENGLISH,
  JAMB_SUBJECTS,
  JAMB_SUBJECT_COUNT,
  MAX_OLEVEL_SUBJECTS,
  MIN_OLEVEL_SUBJECTS,
  OLEVEL_GRADES,
  OLEVEL_SUBJECTS,
  POPULAR_COURSES,
} from "../constants";
import { onboardingService } from "../onboarding.service";
import type { AcademicProfile, OlevelGrade } from "../onboarding.types";
import { getNextRoute } from "../routing";
import { useEditMode } from "../useAdvance";
import { useStepBack } from "../useStepBack";

type Step = 1 | 2 | 3 | 4;
const FORM_STEPS = 3;
const MATHS = "Mathematics";
const REQUIRED_OLEVEL = [ENGLISH, MATHS];

/** "University of Ilorin (ILR)" -> "University of Ilorin". */
const plainName = (name: string) => name.replace(/\s*\(.*\)$/, "");

/** One entry per university (the auth list has a duplicate Ilorin code). */
const INSTITUTIONS = UNIVERSITIES.filter(
  (option, index, list) =>
    list.findIndex(
      (other) => plainName(other.name) === plainName(option.name),
    ) === index,
);

/** Post-UTME CBT IDs start with the university code, e.g. UNILAG/2026/12345. */
function institutionFromDisplayId(displayId: string | undefined) {
  const code = displayId?.split("/")[0];
  const match = UNIVERSITIES.find((option) => option.value === code);
  return match ? plainName(match.name) : null;
}

const STEP_COPY: Record<Step, { title: string; subtitle: string }> = {
  1: {
    title: "Where are you headed?",
    subtitle: "Your target school and course set the cut-off we aim for.",
  },
  2: {
    title: "Your JAMB result",
    subtitle: "Your UTME score and the four subjects you wrote.",
  },
  3: {
    title: "Your O'level grades",
    subtitle: "WAEC, NECO or GCE. Add at least five, with English and Maths.",
  },
  4: { title: "You're all set!", subtitle: "Here's where you stand today." },
};

function SectionLabel({ children, hint }: { children: string; hint?: string }) {
  return (
    <View className="mb-3 flex-row items-center justify-between">
      <Text weight="bold" className="text-sm text-ink-700">
        {children}
      </Text>
      {hint ? (
        <Text weight="semibold" className="text-xs text-ink-500">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

function GradeRow({
  subject,
  grade,
  removable,
  onGrade,
  onRemove,
}: {
  subject: string;
  grade: OlevelGrade | undefined;
  removable: boolean;
  onGrade: (grade: OlevelGrade) => void;
  onRemove: () => void;
}) {
  return (
    <View className="gap-3 rounded-2xl border-[1.5px] border-ink-100 bg-white p-4">
      <View className="flex-row items-center justify-between">
        <Text weight="bold" className="text-[15px]">
          {subject}
        </Text>
        {removable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${subject}`}
            hitSlop={10}
            onPress={onRemove}
            className="h-8 w-8 items-center justify-center rounded-full active:bg-ink-50"
          >
            <Icon name="close" size={18} color={colors.ink[400]} />
          </Pressable>
        ) : (
          <Text weight="semibold" className="text-xs text-ink-400">
            Required
          </Text>
        )}
      </View>
      {/* All nine grades share the row, so none hide off-screen. */}
      <View accessibilityRole="radiogroup" className="flex-row gap-1">
        {OLEVEL_GRADES.map((option) => (
          <Chip
            key={option}
            size="sm"
            label={option}
            accessibilityLabel={`${subject} ${option}`}
            selected={grade === option}
            onPress={() => onGrade(option)}
            className="flex-1 rounded-lg px-0"
          />
        ))}
      </View>
    </View>
  );
}

function competitivenessTone(label: string | undefined) {
  const lower = label?.toLowerCase() ?? "";
  if (lower.includes("not") || lower.includes("low")) return "warning";
  return "success";
}

export function AcademicProfileScreen() {
  const { user, updateUser } = useAuth();
  const editing = useEditMode();
  const [step, setStep] = useState<Step>(1);

  // When editing, start from what the student saved last time.
  const [saved] = useState(() => (user ? getAcademicProfile(user) : null));
  const [institution, setInstitution] = useState<string | null>(
    () => saved?.targetInstitution ?? institutionFromDisplayId(user?.displayId),
  );
  const [course, setCourse] = useState(saved?.targetCourse ?? "");
  const [score, setScore] = useState(
    saved?.jambScore != null ? String(saved.jambScore) : "",
  );
  const [jambPicked, setJambPicked] = useState<string[]>(
    () =>
      saved?.jambSubjects
        ?.filter((subject) => subject !== ENGLISH)
        .slice(0, JAMB_SUBJECT_COUNT - 1) ?? [],
  );
  const [olevel, setOlevel] = useState<
    { subject: string; grade?: OlevelGrade }[]
  >(() =>
    Object.entries(saved?.olevelResults ?? {}).map(([subject, grade]) => ({
      subject,
      grade,
    })),
  );
  const [showAddSubject, setShowAddSubject] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [result, setResult] = useState<AcademicProfile | null>(null);

  const jambSubjects = [ENGLISH, ...jambPicked];
  const scoreValue = Number(score);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user || !institution) throw new Error("Choose your institution.");
      const olevelResults = Object.fromEntries(
        olevel.map((row) => [row.subject, row.grade as OlevelGrade]),
      );
      return onboardingService.saveAcademicProfile(user, {
        targetInstitution: institution,
        targetCourse: course.trim(),
        jambScore: scoreValue,
        jambSubjects,
        olevelResults,
      });
    },
    onSuccess: async (saved) => {
      await updateUser(saved.user);
      setResult(saved.profile);
      setStep(4);
      successHaptic();
    },
  });

  const goBack = useCallback(() => {
    setStep((current) => (current > 1 ? ((current - 1) as Step) : current));
  }, []);
  useStepBack(step === 2 || step === 3, goBack);

  const toggleJamb = (subject: string) => {
    setJambPicked((current) =>
      current.includes(subject)
        ? current.filter((value) => value !== subject)
        : current.length < JAMB_SUBJECT_COUNT - 1
          ? [...current, subject]
          : current,
    );
  };

  /** Seeds the O'level list from English, Maths and the JAMB subjects. */
  const enterOlevelStep = () => {
    setOlevel((current) => {
      const existing = new Map(current.map((row) => [row.subject, row.grade]));
      const seed = [...new Set([...REQUIRED_OLEVEL, ...jambSubjects])];
      const extras = current.filter((row) => !seed.includes(row.subject));
      return [
        ...seed.map((subject) => ({ subject, grade: existing.get(subject) })),
        ...extras,
      ].slice(0, MAX_OLEVEL_SUBJECTS);
    });
    setStep(3);
  };

  const submitJamb = () => {
    if (!score) return setScoreError("Enter your UTME score.");
    if (scoreValue < 0 || scoreValue > 400) {
      return setScoreError("UTME scores range from 0 to 400.");
    }
    setScoreError(null);
    enterOlevelStep();
  };

  const addableSubjects = useMemo(
    () =>
      OLEVEL_SUBJECTS.filter(
        (subject) => !olevel.some((row) => row.subject === subject),
      ),
    [olevel],
  );

  const gradedCount = olevel.filter((row) => row.grade).length;
  const olevelComplete =
    olevel.length >= MIN_OLEVEL_SUBJECTS && gradedCount === olevel.length;

  const copy = STEP_COPY[step];

  if (step === 4 && result) {
    const tone = competitivenessTone(result.competitiveness);
    return (
      <AuthShell
        eyebrow="Profile saved"
        title={copy.title}
        subtitle={copy.subtitle}
        onBack={null}
      >
        <Animated.View
          entering={ZoomIn.springify().damping(14)}
          className="overflow-hidden rounded-3xl"
        >
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ padding: 24 }}
          >
            <View className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
            <Text
              weight="bold"
              className="text-xs uppercase tracking-[1.5px] text-accent-300"
            >
              Projected aggregate
            </Text>
            <View className="mt-2 flex-row items-end gap-1">
              <Text
                weight="extrabold"
                className="text-[48px] leading-[56px] text-white"
              >
                {result.projectedAggregate ?? "–"}
              </Text>
              <Text
                weight="semibold"
                className="mb-2.5 text-base text-white/60"
              >
                / 100
              </Text>
            </View>
            <Text className="mt-1 text-sm leading-5 text-white/70">
              {result.targetCourse} at {result.targetInstitution}
            </Text>
          </LinearGradient>
        </Animated.View>

        {result.competitiveness ? (
          <Animated.View
            entering={FadeInDown.duration(400).delay(200)}
            className={cn(
              "mt-4 flex-row items-center gap-3 rounded-2xl p-4",
              tone === "success" ? "bg-success-50" : "bg-warning-50",
            )}
          >
            <Icon
              name={tone === "success" ? "trending-up" : "alert-circle"}
              size={22}
              color={
                tone === "success" ? colors.success[600] : colors.warning[700]
              }
            />
            <View className="flex-1">
              <Text
                weight="bold"
                className={
                  tone === "success" ? "text-success-700" : "text-warning-700"
                }
              >
                {result.competitiveness}
              </Text>
              <Text className="text-xs leading-5 text-ink-600">
                Practice raises your Post-UTME score, and your aggregate with
                it.
              </Text>
            </View>
          </Animated.View>
        ) : null}

        <Animated.View entering={FadeInDown.duration(400).delay(300)}>
          <Button
            label={editing ? "Done" : "Go to my dashboard"}
            rightIcon={editing ? "checkmark" : "arrow-forward"}
            onPress={() => {
              if (editing && router.canGoBack()) router.back();
              else if (user) router.replace(getNextRoute(user));
            }}
            className="mt-8"
          />
        </Animated.View>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow={`Step ${step} of ${FORM_STEPS}`}
      title={copy.title}
      subtitle={copy.subtitle}
      onBack={
        step !== 1
          ? goBack
          : editing
            ? () => router.back()
            : () => router.replace("/onboarding/prep")
      }
      footer={editing ? undefined : <SignOutLink />}
    >
      <StepDots step={step} total={FORM_STEPS} className="mb-6" />

      {step === 1 ? (
        <Animated.View key="target" entering={FadeIn.duration(250)}>
          <SectionLabel>Target institution</SectionLabel>
          <View className="gap-2.5">
            {INSTITUTIONS.map((option) => {
              const name = plainName(option.name);
              return (
                <OptionCard
                  key={option.value}
                  title={name}
                  description={option.value}
                  selected={institution === name}
                  onPress={() => setInstitution(name)}
                />
              );
            })}
          </View>

          <View className="mt-7">
            <TextField
              label="Course you want to study"
              icon="school-outline"
              value={course}
              onChangeText={setCourse}
              placeholder="e.g. Computer Science"
              autoCapitalize="words"
              returnKeyType="done"
            />
            <View className="mt-3 flex-row flex-wrap gap-2">
              {POPULAR_COURSES.map((option) => (
                <Chip
                  key={option}
                  size="sm"
                  label={option}
                  selected={course.trim() === option}
                  onPress={() => setCourse(option)}
                />
              ))}
            </View>
          </View>

          <Button
            label="Continue"
            rightIcon="arrow-forward"
            disabled={!institution || course.trim().length < 2}
            onPress={() => setStep(2)}
            className="mt-8"
          />
        </Animated.View>
      ) : null}

      {step === 2 ? (
        <Animated.View key="jamb" entering={FadeIn.duration(250)}>
          <TextField
            label="UTME score"
            icon="ribbon-outline"
            value={score}
            onChangeText={(text) => {
              setScore(text.replace(/\D/g, "").slice(0, 3));
              setScoreError(null);
            }}
            placeholder="e.g. 268"
            keyboardType="number-pad"
            returnKeyType="done"
            error={scoreError}
            hint="Out of 400"
          />

          <View className="mt-7">
            <SectionLabel
              hint={`${jambSubjects.length} of ${JAMB_SUBJECT_COUNT}`}
            >
              UTME subjects
            </SectionLabel>
            <View className="flex-row flex-wrap gap-2">
              {JAMB_SUBJECTS.map((subject) => {
                const isEnglish = subject === ENGLISH;
                const selected = isEnglish || jambPicked.includes(subject);
                return (
                  <Chip
                    key={subject}
                    size="sm"
                    multiple
                    label={subject}
                    locked={isEnglish}
                    selected={selected}
                    disabled={
                      !selected && jambSubjects.length >= JAMB_SUBJECT_COUNT
                    }
                    onPress={() => toggleJamb(subject)}
                  />
                );
              })}
            </View>
          </View>

          <Button
            label="Continue"
            rightIcon="arrow-forward"
            disabled={!score || jambSubjects.length !== JAMB_SUBJECT_COUNT}
            onPress={submitJamb}
            className="mt-8"
          />
        </Animated.View>
      ) : null}

      {step === 3 ? (
        <Animated.View key="olevel" entering={FadeIn.duration(250)}>
          <SectionLabel hint={`${gradedCount} of ${olevel.length} graded`}>
            Subjects and grades
          </SectionLabel>

          <View className="gap-3">
            {olevel.map((row) => (
              <GradeRow
                key={row.subject}
                subject={row.subject}
                grade={row.grade}
                removable={!REQUIRED_OLEVEL.includes(row.subject)}
                onGrade={(grade) =>
                  setOlevel((current) =>
                    current.map((item) =>
                      item.subject === row.subject ? { ...item, grade } : item,
                    ),
                  )
                }
                onRemove={() =>
                  setOlevel((current) =>
                    current.filter((item) => item.subject !== row.subject),
                  )
                }
              />
            ))}
          </View>

          {olevel.length < MAX_OLEVEL_SUBJECTS ? (
            showAddSubject ? (
              <Animated.View
                entering={FadeInDown.duration(250)}
                className="mt-4 rounded-2xl bg-ink-50 p-4"
              >
                <Text weight="bold" className="mb-3 text-sm text-ink-700">
                  Add a subject
                </Text>
                <View className="flex-row flex-wrap gap-2">
                  {addableSubjects.map((subject) => (
                    <Chip
                      key={subject}
                      size="sm"
                      label={subject}
                      selected={false}
                      onPress={() => {
                        setOlevel((current) => [...current, { subject }]);
                        setShowAddSubject(false);
                      }}
                    />
                  ))}
                </View>
              </Animated.View>
            ) : (
              <Button
                label="Add another subject"
                variant="ghost"
                size="md"
                leftIcon="add"
                onPress={() => setShowAddSubject(true)}
                className="mt-3"
              />
            )
          ) : null}

          <View className="mt-8 gap-4">
            <ErrorBanner
              message={
                saveMutation.error ? getErrorMessage(saveMutation.error) : null
              }
            />
            <Button
              label={
                olevel.length < MIN_OLEVEL_SUBJECTS
                  ? `Add ${MIN_OLEVEL_SUBJECTS - olevel.length} more subject${MIN_OLEVEL_SUBJECTS - olevel.length === 1 ? "" : "s"}`
                  : gradedCount < olevel.length
                    ? "Grade every subject"
                    : "See my aggregate"
              }
              rightIcon={olevelComplete ? "sparkles" : undefined}
              disabled={!olevelComplete}
              loading={saveMutation.isPending}
              onPress={() => saveMutation.mutate()}
            />
          </View>
        </Animated.View>
      ) : null}
    </AuthShell>
  );
}
