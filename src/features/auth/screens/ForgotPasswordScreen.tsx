import { router } from "expo-router";
import { Linking, Pressable, View } from "react-native";

import { Button, Icon, Text, type IconName } from "@/components/ui";
import { colors } from "@/theme";

import { AuthShell } from "../components/AuthShell";
import { SUPPORT } from "../constants";

function ContactRow({
  icon,
  label,
  value,
  onPress,
}: {
  icon: IconName;
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${value}`}
      onPress={onPress}
      className="flex-row items-center gap-4 rounded-2xl border-[1.5px] border-ink-100 bg-white p-4 active:bg-ink-50"
    >
      <View className="h-11 w-11 items-center justify-center rounded-xl bg-primary-50">
        <Icon name={icon} size={20} color={colors.primary[700]} />
      </View>
      <View className="flex-1">
        <Text className="text-xs text-ink-500">{label}</Text>
        <Text weight="bold" className="text-[15px]">
          {value}
        </Text>
      </View>
      <Icon name="chevron-forward" size={18} color={colors.ink[400]} />
    </Pressable>
  );
}

/**
 * The backend has no password-reset endpoint yet, so this screen points
 * students to the password-free login methods and to support.
 */
export function ForgotPasswordScreen() {
  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="No problem. You can still get into your account."
    >
      <View className="rounded-3xl bg-primary-50 p-5">
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-primary-700">
            <Icon name="flash" size={18} color={colors.white} />
          </View>
          <Text weight="bold" className="flex-1 text-base">
            Log in without a password
          </Text>
        </View>
        <Text className="mt-3 text-sm leading-6 text-ink-600">
          Your CBT ID and phone number work on their own, with no password
          needed.
        </Text>
        <View className="mt-5 gap-3">
          <Button
            label="Log in with CBT ID"
            leftIcon="id-card-outline"
            onPress={() => router.replace("/login?method=cbtid")}
          />
          <Button
            label="Log in with phone number"
            variant="outline"
            leftIcon="call-outline"
            onPress={() => router.replace("/login?method=phone")}
          />
        </View>
      </View>

      <Text weight="bold" className="mb-3 mt-8 text-sm text-ink-700">
        Still stuck? Contact support
      </Text>
      <View className="gap-3">
        <ContactRow
          icon="mail-outline"
          label="Email us"
          value={SUPPORT.email}
          onPress={() =>
            Linking.openURL(
              `mailto:${SUPPORT.email}?subject=${encodeURIComponent("Help logging in")}`,
            )
          }
        />
        <ContactRow
          icon="call-outline"
          label="Call us"
          value={SUPPORT.phoneDisplay}
          onPress={() => Linking.openURL(`tel:${SUPPORT.phoneDial}`)}
        />
      </View>
    </AuthShell>
  );
}
