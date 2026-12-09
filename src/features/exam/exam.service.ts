import { useMutation, useQuery } from "@tanstack/react-query";
import { router } from "expo-router";

import { env } from "@/config/env";
import type { User } from "@/features/auth";

import type { ExamBackend } from "./exam.backend";
import type { Exam, GenerateExamInput } from "./exam.types";
import { liveExamApi } from "./liveExamApi";
import { mockExamApi } from "./mock/mockExamApi";

/**
 * Sample data until the backend documents the exam responses. Set
 * EXPO_PUBLIC_EXAM_SOURCE=live to use the real endpoints.
 */
export const examBackend: ExamBackend =
  env.examSource === "live" ? liveExamApi : mockExamApi;

export const attemptsKey = (userId: string) => ["exam-attempts", userId];
export const attemptKey = (attemptId: string) => ["exam-attempt", attemptId];

/** The exam being sat. Kept outside React so it survives navigation. */
let activeExam: Exam | null = null;

export const examSession = {
  get: () => activeExam,
  start(exam: Exam) {
    activeExam = exam;
  },
  clear() {
    activeExam = null;
  },
};

export function useAttempts(user: User) {
  return useQuery({
    queryKey: attemptsKey(user.id),
    queryFn: () => examBackend.getAttempts(user.id),
  });
}

export function useAttempt(attemptId: string) {
  return useQuery({
    queryKey: attemptKey(attemptId),
    queryFn: () => examBackend.getAttempt(attemptId),
    enabled: attemptId.length > 0,
  });
}

/** Generates an exam and opens it. */
export function useStartExam({ replace = false } = {}) {
  return useMutation({
    mutationFn: (input: GenerateExamInput) => examBackend.generate(input),
    onSuccess: (exam) => {
      examSession.start(exam);
      if (replace) router.replace("/exam/session");
      else router.push("/exam/session");
    },
  });
}
