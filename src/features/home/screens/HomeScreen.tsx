import { useMutation } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Icon, Text, type IconName } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { getNextRoute } from "@/features/onboarding/routing";
import { colors, gradients } from "@/theme";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function StatTile({
  icon,
  label,
  value,
}: {
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <View className="flex-1 gap-3 rounded-3xl border border-ink-100 bg-white p-4">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary-50">
        <Icon name={icon} size={20} color={colors.primary[700]} />
      </View>
      <View>
        <Text weight="extrabold" className="text-xl">
          {value}
        </Text>
        <Text className="text-xs text-ink-500">{label}</Text>
      </View>
    </View>
  );
}

export function HomeScreen() {
  const { user, logout } = useAuth();
  const insets = useSafeAreaInsets();
  const logoutMutation = useMutation({ mutationFn: logout });

  if (!user) return null;

  // A stale session can land here before setup is finished.
  const nextRoute = getNextRoute(user);
  if (nextRoute !== "/home") return <Redirect href={nextRoute} />;

  const firstName = user.fullName.split(" ")[0];
  const prepLabel =
    user.prepType === "POST_UTME"
      ? "Post-UTME"
      : user.prepType === "JAMB"
        ? "JAMB / UTME"
        : "Not set";

  return (
    <ScrollView
      className="flex-1 bg-ink-50"
      contentContainerStyle={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 32,
      }}
      showsVerticalScrollIndicator={false}
    >
      <StatusBar style="dark" />
      <View className="w-full max-w-md gap-6 self-center px-6">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-full bg-primary-700">
            <Text weight="bold" className="text-base text-white">
              {initials(user.fullName)}
            </Text>
          </View>
          <View className="flex-1">
            <Text className="text-sm text-ink-500">Welcome back</Text>
            <Text weight="extrabold" className="text-xl tracking-tight">
              {firstName} 👋
            </Text>
          </View>
        </View>

        <View className="overflow-hidden rounded-3xl">
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ padding: 24 }}
          >
            <View className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-white/10" />
            <Text
              weight="bold"
              className="text-xs uppercase tracking-[1.5px] text-accent-300"
            >
              Your CBT ID
            </Text>
            <Text
              weight="extrabold"
              selectable
              className="mt-1 text-2xl tracking-wider text-white"
            >
              {user.displayId}
            </Text>
            <Text className="mt-4 text-sm leading-5 text-white/70">
              Practice exams and your AI tutor are coming to the app soon.
            </Text>
          </LinearGradient>
        </View>

        <View className="flex-row gap-4">
          <StatTile
            icon="sparkles-outline"
            label="AI credits"
            value={String(user.aiCredits ?? 0)}
          />
          <StatTile
            icon="school-outline"
            label="Preparing for"
            value={prepLabel}
          />
        </View>

        <Button
          label="Log out"
          variant="danger"
          leftIcon="log-out-outline"
          loading={logoutMutation.isPending}
          onPress={() => logoutMutation.mutate()}
        />
      </View>
    </ScrollView>
  );
}
