import { ComingSoon } from "@/components/layout/ComingSoon";

export function ProgressScreen() {
  return (
    <ComingSoon
      title="Progress"
      subtitle="See how ready you are."
      icon="stats-chart"
      headline="Know exactly where to focus"
      features={[
        {
          icon: "pie-chart-outline",
          title: "Accuracy by subject",
          body: "See how you're doing in each of your subjects at a glance.",
        },
        {
          icon: "trending-up-outline",
          title: "Your score over time",
          body: "Track every practice exam and watch your scores climb.",
        },
        {
          icon: "locate-outline",
          title: "Weak topics",
          body: "The topics costing you marks, so you know what to revise next.",
        },
      ]}
    />
  );
}
