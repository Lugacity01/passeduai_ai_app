import { ComingSoon } from "@/components/layout/ComingSoon";

export function TutorScreen() {
  return (
    <ComingSoon
      title="AI Tutor"
      subtitle="Your study partner, any time of day."
      icon="sparkles"
      headline="Ask anything. Get it explained."
      features={[
        {
          icon: "chatbubbles-outline",
          title: "Chat like a real tutor",
          body: "Ask about any topic or past question and get a clear, step-by-step answer.",
        },
        {
          icon: "mic-outline",
          title: "Talk instead of typing",
          body: "Ask out loud and hear the explanation read back to you.",
        },
        {
          icon: "flash-outline",
          title: "Runs on AI credits",
          body: "Each answer uses credits. Your balance is shown on Home.",
        },
      ]}
    />
  );
}
