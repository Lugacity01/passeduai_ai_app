import { ActivityIndicator, View } from "react-native";

import { getErrorMessage } from "@/lib/api";
import { colors } from "@/theme";

import { Button } from "./Button";
import { Icon } from "./Icon";
import { Text } from "./Text";

interface QueryStateProps {
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  /** Shown while loading, e.g. "Loading departments". */
  loadingLabel?: string;
  /** Shown when the request succeeded but returned nothing. */
  isEmpty?: boolean;
  emptyLabel?: string;
}

/**
 * Loading, error and empty states for a query. Renders nothing once the
 * data is ready, so it can sit above the real content.
 */
export function QueryState({
  isLoading,
  error,
  onRetry,
  loadingLabel = "Loading",
  isEmpty = false,
  emptyLabel = "Nothing here yet.",
}: QueryStateProps) {
  if (isLoading) {
    return (
      <View className="items-center gap-3 py-12">
        <ActivityIndicator color={colors.primary[700]} />
        <Text className="text-sm text-ink-500">{loadingLabel}</Text>
      </View>
    );
  }

  if (error || isEmpty) {
    return (
      <View className="items-center gap-4 rounded-3xl bg-ink-50 px-6 py-10">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white">
          <Icon
            name={error ? "cloud-offline-outline" : "file-tray-outline"}
            size={24}
            color={colors.ink[500]}
          />
        </View>
        <Text className="text-center text-sm leading-5 text-ink-600">
          {error ? getErrorMessage(error) : emptyLabel}
        </Text>
        {error ? (
          <Button
            label="Try again"
            variant="secondary"
            size="md"
            leftIcon="refresh"
            onPress={onRetry}
          />
        ) : null}
      </View>
    );
  }

  return null;
}
