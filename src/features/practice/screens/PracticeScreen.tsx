import { ComingSoon } from "@/components/layout/ComingSoon";

export function PracticeScreen() {
  return (
    <ComingSoon
      title="Practice"
      subtitle="Real CBT exams in your subjects."
      icon="document-text"
      headline="JAMB-style exams, right on your phone"
      features={[
        {
          icon: "timer-outline",
          title: "Timed like the real thing",
          body: "Full mock exams or quick subject drills, with a live timer.",
        },
        {
          icon: "grid-outline",
          title: "Question grid and flags",
          body: "Jump between questions, flag tricky ones and review before you submit.",
        },
        {
          icon: "sparkles-outline",
          title: "Instant results with AI",
          body: "See your score at once, and get every wrong answer explained.",
        },
      ]}
    />
  );
}
