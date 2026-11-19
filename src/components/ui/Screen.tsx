import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { cn } from "@/lib/cn";

interface ScreenProps {
  children: ReactNode;
  /** Scrollable with keyboard avoidance, for forms and long content. */
  scroll?: boolean;
  className?: string;
}

export function Screen({ children, scroll, className }: ScreenProps) {
  const contentClass = cn("grow px-6 py-6", className);

  return (
    <SafeAreaView className="flex-1 bg-ink-50">
      {scroll ? (
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerClassName={contentClass}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <View className={cn("flex-1", contentClass)}>{children}</View>
      )}
    </SafeAreaView>
  );
}
