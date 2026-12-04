import { View } from "react-native";

import { cn } from "@/lib/cn";

interface StepDotsProps {
  /** 1-based current step. */
  step: number;
  total: number;
  className?: string;
}

/** A segmented progress bar for multi-step forms. */
export function StepDots({ step, total, className }: StepDotsProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${step} of ${total}`}
      className={cn("flex-row gap-2", className)}
    >
      {Array.from({ length: total }, (_, index) => (
        <View
          key={index}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            index < step ? "bg-primary-700" : "bg-ink-100",
          )}
        />
      ))}
    </View>
  );
}
