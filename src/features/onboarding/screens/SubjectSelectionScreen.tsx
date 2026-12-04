import { useMutation, useQuery } from "@tanstack/react-query";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import {
  Button,
  Chip,
  ErrorBanner,
  OptionCard,
  QueryState,
  StepDots,
  Text,
} from "@/components/ui";
import { useAuth } from "@/features/auth";
import { useStudentSubjects } from "@/features/student/student";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { getErrorMessage } from "@/lib/api";

import { SignOutLink } from "../components/SignOutLink";
import { JAMB_SUBJECT_COUNT, departmentIcon } from "../constants";
import { onboardingService } from "../onboarding.service";
import type { Course, Department } from "../onboarding.types";
import { useAdvance, useEditMode } from "../useAdvance";
import { useStepBack } from "../useStepBack";

/** "Use of English" or "English Language", but not "Literature in English". */
function isEnglish(course: Course) {
  const name = course.name.toLowerCase();
  return name.includes("english") && !name.includes("literature");
}

export function SubjectSelectionScreen() {
  const { user } = useAuth();
  const advance = useAdvance();
  const editing = useEditMode();
  const [department, setDepartment] = useState<Department | null>(null);
  const [step, setStep] = useState<1 | 2>(1);
  // null until the student touches the list: start from their saved picks.
  const [touched, setTouched] = useState<number[] | null>(null);

  const departmentsQuery = useQuery({
    queryKey: ["departments"],
    queryFn: onboardingService.getDepartments,
    staleTime: Infinity,
  });

  const coursesQuery = useQuery({
    queryKey: ["departments", department?.id, "courses"],
    queryFn: () => onboardingService.getCourses(department!.id),
    enabled: department !== null && step === 2,
    staleTime: Infinity,
  });

  const courses = useMemo(() => coursesQuery.data ?? [], [coursesQuery.data]);
  const english = courses.find(isEnglish);
  const saved = useStudentSubjects(user!);
  const picked =
    touched ??
    saved.courseIds.filter((id) => courses.some((course) => course.id === id));
  const selectedIds = english
    ? [english.id, ...picked.filter((id) => id !== english.id)]
    : picked;
  const remaining = JAMB_SUBJECT_COUNT - selectedIds.length;

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!user || !department) throw new Error("Pick your department first.");
      return onboardingService.saveCourses(user, department.id, selectedIds);
    },
    onSuccess: advance,
  });

  const goToStepOne = useCallback(() => setStep(1), []);
  useStepBack(step === 2, goToStepOne);

  const chooseDepartment = (next: Department) => {
    if (next.id !== department?.id) setTouched(null);
    setDepartment(next);
  };

  const toggleCourse = (id: number) => {
    setTouched(
      picked.includes(id)
        ? picked.filter((value) => value !== id)
        : selectedIds.length < JAMB_SUBJECT_COUNT
          ? [...picked, id]
          : picked,
    );
  };

  const departments = departmentsQuery.data ?? [];

  return (
    <AuthShell
      eyebrow={`Step ${step} of 2`}
      title={step === 1 ? "Choose your department" : "Pick your subjects"}
      subtitle={
        step === 1
          ? "This decides which UTME subjects you can combine."
          : `Choose ${JAMB_SUBJECT_COUNT} subjects, exactly as on your JAMB registration.`
      }
      onBack={
        step === 2
          ? goToStepOne
          : editing
            ? () => router.back()
            : () => router.replace("/onboarding/prep")
      }
      footer={editing ? undefined : <SignOutLink />}
    >
      <StepDots step={step} total={2} className="mb-6" />

      {step === 1 ? (
        <Animated.View key="departments" entering={FadeIn.duration(250)}>
          <QueryState
            isLoading={departmentsQuery.isPending}
            error={departmentsQuery.error}
            onRetry={() => departmentsQuery.refetch()}
            loadingLabel="Loading departments"
            isEmpty={departmentsQuery.isSuccess && departments.length === 0}
            emptyLabel="No departments are available right now."
          />
          <View className="gap-3">
            {departments.map((option) => (
              <OptionCard
                key={option.id}
                title={option.name}
                description={option.description ?? undefined}
                icon={departmentIcon(option.name)}
                selected={department?.id === option.id}
                onPress={() => chooseDepartment(option)}
              />
            ))}
          </View>
          <Button
            label="Continue"
            rightIcon="arrow-forward"
            disabled={!department}
            onPress={() => setStep(2)}
            className="mt-8"
          />
        </Animated.View>
      ) : (
        <Animated.View key="courses" entering={FadeIn.duration(250)}>
          <View className="mb-4 flex-row items-center justify-between">
            <Text weight="bold" className="text-sm text-ink-700">
              {department?.name} subjects
            </Text>
            <Text
              weight="semibold"
              className={
                remaining === 0
                  ? "text-sm text-success-600"
                  : "text-sm text-ink-500"
              }
            >
              {selectedIds.length} of {JAMB_SUBJECT_COUNT} selected
            </Text>
          </View>

          <QueryState
            isLoading={coursesQuery.isPending}
            error={coursesQuery.error}
            onRetry={() => coursesQuery.refetch()}
            loadingLabel="Loading subjects"
            isEmpty={coursesQuery.isSuccess && courses.length === 0}
            emptyLabel="No subjects are listed for this department yet."
          />

          <View className="flex-row flex-wrap gap-2.5">
            {courses.map((course) => {
              const selected = selectedIds.includes(course.id);
              return (
                <Chip
                  key={course.id}
                  label={course.name}
                  multiple
                  locked={course.id === english?.id}
                  selected={selected}
                  disabled={!selected && remaining === 0}
                  onPress={() => toggleCourse(course.id)}
                />
              );
            })}
          </View>

          {english ? (
            <Text className="mt-4 text-xs leading-5 text-ink-500">
              {english.name} is compulsory for every UTME candidate.
            </Text>
          ) : null}

          <View className="mt-8 gap-4">
            <ErrorBanner
              message={
                saveMutation.error ? getErrorMessage(saveMutation.error) : null
              }
            />
            <Button
              label={
                remaining > 0 ? `Pick ${remaining} more` : "Save and continue"
              }
              rightIcon={remaining > 0 ? undefined : "arrow-forward"}
              disabled={remaining !== 0}
              loading={saveMutation.isPending}
              onPress={() => saveMutation.mutate()}
            />
          </View>
        </Animated.View>
      )}
    </AuthShell>
  );
}
