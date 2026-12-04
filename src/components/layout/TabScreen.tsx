import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui";

interface TabScreenProps {
  /** Large page title. Omit when the screen draws its own header. */
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

/** Scrolling page for a tab: light background, centred content column. */
export function TabScreen({ title, subtitle, children }: TabScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      className="flex-1 bg-ink-50"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      <View className="w-full max-w-md gap-6 self-center px-5">
        {title ? (
          <View className="gap-1">
            <Text weight="extrabold" className="text-[28px] tracking-tight">
              {title}
            </Text>
            {subtitle ? (
              <Text className="text-sm leading-5 text-ink-500">{subtitle}</Text>
            ) : null}
          </View>
        ) : null}
        {children}
      </View>
    </ScrollView>
  );
}

/** A section title with an optional action on the right. */
export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: ReactNode;
}) {
  return (
    <View className="mb-3 flex-row items-center justify-between">
      <Text weight="bold" className="text-base">
        {title}
      </Text>
      {action}
    </View>
  );
}
