import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { FlatList, Pressable, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, QueryState, Text } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { colors } from "@/theme";

import { AttemptRow } from "../components/AttemptRow";
import { useAttempts } from "../exam.service";

/** Every exam the student has finished, newest first. */
export function HistoryScreen() {
  const { user } = useAuth();
  const attempts = useAttempts(user!);
  const insets = useSafeAreaInsets();
  const list = attempts.data ?? [];

  return (
    <View className="flex-1 bg-ink-50">
      <StatusBar style="dark" />
      <FlatList
        data={list}
        keyExtractor={(attempt) => attempt.attemptId}
        contentContainerStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 32,
        }}
        ListHeaderComponent={
          <View className="w-full max-w-md gap-4 self-center px-5 pb-4">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back"
              hitSlop={8}
              onPress={() => router.back()}
              className="h-10 w-10 items-center justify-center rounded-full bg-white"
            >
              <Icon name="chevron-back" size={20} color={colors.ink[700]} />
            </Pressable>
            <Text weight="extrabold" className="text-[28px] tracking-tight">
              Exam history
            </Text>
            <QueryState
              isLoading={attempts.isPending}
              error={attempts.error}
              onRetry={() => attempts.refetch()}
              loadingLabel="Loading your exams"
              isEmpty={attempts.isSuccess && list.length === 0}
              emptyLabel="You haven't finished an exam yet."
            />
          </View>
        }
        renderItem={({ item, index }) => (
          <Animated.View
            entering={FadeInDown.duration(350).delay(Math.min(index, 8) * 50)}
            className="w-full max-w-md self-center px-5 pb-2.5"
          >
            <AttemptRow attempt={item} />
          </Animated.View>
        )}
      />
    </View>
  );
}
