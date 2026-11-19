import { Pressable, View } from "react-native";

import { Text } from "@/components/ui";

interface InlineLinkProps {
  prompt: string;
  action: string;
  onPress: () => void;
}

/** "Don't have an account? Sign up" style footer. */
export function InlineLink({ prompt, action, onPress }: InlineLinkProps) {
  return (
    <View className="flex-row items-center justify-center gap-1.5">
      <Text className="text-sm text-ink-500">{prompt}</Text>
      <Pressable accessibilityRole="link" hitSlop={8} onPress={onPress}>
        <Text weight="bold" className="text-sm text-primary-700">
          {action}
        </Text>
      </Pressable>
    </View>
  );
}
