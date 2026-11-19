import { ActivityIndicator, View } from "react-native";

import { colors } from "@/theme";

import { Logo } from "./Logo";
import { Text } from "./Text";

export function LoadingView({ message }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-6 bg-white">
      <Logo size="lg" />
      <ActivityIndicator color={colors.primary[700]} />
      {message ? <Text className="text-sm text-ink-500">{message}</Text> : null}
    </View>
  );
}
