import { useMutation } from "@tanstack/react-query";
import * as WebBrowser from "expo-web-browser";
import { View } from "react-native";

import { Button, Icon, Text } from "@/components/ui";
import { useAuth } from "@/features/auth";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { colors } from "@/theme";

const WEB_DASHBOARD_URL = "https://www.passeduai.com/auth/login";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "super admin",
  admin: "admin",
  teacher: "teacher",
  parent: "parent",
};

/** Staff and parent accounts manage everything from the web dashboard. */
export function WebOnlyScreen() {
  const { user, logout } = useAuth();
  const logoutMutation = useMutation({ mutationFn: logout });
  const role = ROLE_LABELS[user?.role ?? ""] ?? "staff";

  return (
    <AuthShell
      eyebrow={`${role} account`}
      title="Your dashboard lives on the web"
      subtitle="The PassEduAI app is built for students. Manage your classes, students and reports on passeduai.com."
      onBack={null}
    >
      <View className="flex-row items-center gap-4 rounded-3xl bg-primary-50 p-5">
        <View className="h-12 w-12 items-center justify-center rounded-2xl bg-primary-700">
          <Icon name="desktop-outline" size={24} color={colors.white} />
        </View>
        <Text className="flex-1 text-sm leading-5 text-ink-700">
          Signed in as{" "}
          <Text weight="bold" className="text-sm">
            {user?.fullName}
          </Text>
          . Use the same login details on the website.
        </Text>
      </View>

      <View className="mt-8 gap-3">
        <Button
          label="Open passeduai.com"
          rightIcon="open-outline"
          onPress={() => WebBrowser.openBrowserAsync(WEB_DASHBOARD_URL)}
        />
        <Button
          label="Log out"
          variant="outline"
          loading={logoutMutation.isPending}
          onPress={() => logoutMutation.mutate()}
        />
      </View>
    </AuthShell>
  );
}
