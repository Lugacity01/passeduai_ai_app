import { Pressable, ScrollView, View } from "react-native";

import { Text } from "@/components/ui";
import { cn } from "@/lib/cn";

import type { AnswerSheet, Question } from "../exam.types";

interface QuestionGridProps {
  questions: Question[];
  subjects: string[];
  answers: AnswerSheet;
  flags: Record<string, boolean>;
  current: number;
  onSelect: (index: number) => void;
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <View className="flex-row items-center gap-1.5">
      <View className={cn("h-3 w-3 rounded", className)} />
      <Text className="text-xs text-ink-500">{label}</Text>
    </View>
  );
}

/** Every question as a numbered cell, grouped by subject. */
export function QuestionGrid({
  questions,
  subjects,
  answers,
  flags,
  current,
  onSelect,
}: QuestionGridProps) {
  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View className="mb-4 flex-row flex-wrap gap-4">
        <Legend className="bg-primary-700" label="Answered" />
        <Legend
          className="border border-ink-300 bg-white"
          label="Not answered"
        />
        <Legend className="bg-warning-500" label="Flagged" />
      </View>

      <View className="gap-5">
        {subjects.map((subject) => {
          const entries = questions
            .map((question, index) => ({ question, index }))
            .filter(({ question }) => question.subject === subject);
          if (entries.length === 0) return null;

          return (
            <View key={subject} className="gap-2.5">
              <Text weight="bold" className="text-sm text-ink-700">
                {subject}
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {entries.map(({ question, index }) => {
                  const answered = answers[question.id] !== undefined;
                  const flagged = flags[question.id];
                  const isCurrent = index === current;
                  return (
                    <Pressable
                      key={question.id}
                      accessibilityRole="button"
                      accessibilityLabel={`Question ${index + 1}${answered ? ", answered" : ""}${flagged ? ", flagged" : ""}`}
                      onPress={() => onSelect(index)}
                      className={cn(
                        "h-11 w-11 items-center justify-center rounded-xl",
                        answered
                          ? "bg-primary-700"
                          : "border border-ink-200 bg-white",
                        isCurrent && "border-2 border-accent-500",
                      )}
                    >
                      <Text
                        weight="bold"
                        className={cn(
                          "text-sm",
                          answered ? "text-white" : "text-ink-700",
                        )}
                      >
                        {index + 1}
                      </Text>
                      {flagged ? (
                        <View className="absolute right-1 top-1 h-2 w-2 rounded-full bg-warning-500" />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
