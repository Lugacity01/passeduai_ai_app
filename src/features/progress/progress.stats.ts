import type { AttemptSummary, ExamType } from "@/features/exam/exam.types";

export interface SubjectStat {
  subject: string;
  correct: number;
  total: number;
  /** 0 to 100, rounded. */
  accuracy: number;
}

export interface TrendPoint {
  attemptId: string;
  examType: ExamType;
  percentage: number;
  submittedAt: string;
}

export interface ProgressStats {
  exams: number;
  questions: number;
  /** Correct answers over all questions, 0 to 100. */
  accuracy: number;
  best: number;
  /** Weakest first. */
  subjects: SubjectStat[];
  /** The last exams, oldest first. */
  trend: TrendPoint[];
  /** Days in a row with at least one exam, ending today or yesterday. */
  streakDays: number;
  examsThisWeek: number;
}

const TREND_LENGTH = 10;
const DAY_MS = 24 * 60 * 60 * 1000;

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100);

/** Local calendar day, e.g. "2026-12-9". */
function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function streak(days: Set<string>, now: Date) {
  const cursor = new Date(now);
  // Today doesn't break the streak until it's over.
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (days.has(dayKey(cursor))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

export function computeProgress(
  attempts: AttemptSummary[],
  now = new Date(),
): ProgressStats {
  const dated = attempts
    .map((attempt) => ({ attempt, date: new Date(attempt.submittedAt) }))
    .filter(({ date }) => !Number.isNaN(date.getTime()))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const questions = attempts.reduce((sum, attempt) => sum + attempt.total, 0);
  const correct = attempts.reduce((sum, attempt) => sum + attempt.correct, 0);

  const bySubject = new Map<string, { correct: number; total: number }>();
  for (const attempt of attempts) {
    for (const score of attempt.bySubject) {
      const entry = bySubject.get(score.subject) ?? { correct: 0, total: 0 };
      entry.correct += score.correct;
      entry.total += score.total;
      bySubject.set(score.subject, entry);
    }
  }

  return {
    exams: attempts.length,
    questions,
    accuracy: percent(correct, questions),
    best: attempts.reduce(
      (max, attempt) => Math.max(max, attempt.percentage),
      0,
    ),
    subjects: [...bySubject.entries()]
      .map(([subject, entry]) => ({
        subject,
        ...entry,
        accuracy: percent(entry.correct, entry.total),
      }))
      .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total),
    trend: dated.slice(-TREND_LENGTH).map(({ attempt }) => ({
      attemptId: attempt.attemptId,
      examType: attempt.examType,
      percentage: attempt.percentage,
      submittedAt: attempt.submittedAt,
    })),
    streakDays: streak(new Set(dated.map(({ date }) => dayKey(date))), now),
    examsThisWeek: dated.filter(
      ({ date }) => now.getTime() - date.getTime() < 7 * DAY_MS,
    ).length,
  };
}

export type SubjectLevel = "strong" | "fair" | "weak";

export function subjectLevel(accuracy: number): SubjectLevel {
  if (accuracy >= 70) return "strong";
  if (accuracy >= 50) return "fair";
  return "weak";
}

export const SUBJECT_LEVEL_LABEL: Record<SubjectLevel, string> = {
  strong: "Strong",
  fair: "Getting there",
  weak: "Needs work",
};
