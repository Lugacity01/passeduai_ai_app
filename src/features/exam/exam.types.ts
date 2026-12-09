export type ExamType = "practice" | "mock";

export interface QuestionOption {
  /** Lower-case letter the backend grades with: "a", "b", ... */
  key: string;
  text: string;
}

export interface Question {
  id: string;
  subject: string;
  text: string;
  options: QuestionOption[];
  correctAnswer: string;
  explanation?: string;
}

/** A generated exam, ready to sit. */
export interface Exam {
  attemptId: string;
  examType: ExamType;
  subjects: string[];
  questions: Question[];
  /** Time allowed. null means untimed. */
  durationSeconds: number | null;
}

/** Answers keyed by question id. */
export type AnswerSheet = Record<string, string>;

export interface SubjectScore {
  subject: string;
  correct: number;
  total: number;
}

export interface AttemptSummary {
  attemptId: string;
  examType: ExamType;
  subjects: string[];
  correct: number;
  total: number;
  /** 0 to 100, rounded. */
  percentage: number;
  /** Time the student took. */
  durationSeconds: number;
  submittedAt: string;
  bySubject: SubjectScore[];
}

export interface ReviewItem {
  question: Question;
  userAnswer: string | null;
  isCorrect: boolean;
}

export interface AttemptDetail extends AttemptSummary {
  items: ReviewItem[];
}

export interface GenerateExamInput {
  subjects: string[];
  examType: ExamType;
}
