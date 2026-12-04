import * as Clipboard from "expo-clipboard";
import { LinearGradient } from "expo-linear-gradient";
import { Redirect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Icon, Text, type IconName } from "@/components/ui";
import { successHaptic } from "@/lib/haptics";
import { colors, gradients } from "@/theme";

import { useAuth } from "../AuthProvider";

const TIPS: { icon: IconName; text: string }[] = [
  { icon: "key-outline", text: "Log in with this CBT ID or your phone number" },
  {
    icon: "mail-outline",
    text: "Using email instead? Your password is your phone number",
  },
  { icon: "camera-outline", text: "Take a screenshot so you don't lose it" },
];

export function SignupSuccessScreen() {
  const { pendingSignup, finishSignup } = useAuth();
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    successHaptic();
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  if (!pendingSignup) return <Redirect href="/welcome" />;

  const firstName = pendingSignup.user.fullName.split(" ")[0];

  const copyId = async () => {
    await Clipboard.setStringAsync(pendingSignup.displayId);
    setCopied(true);
  };

  return (
    <View
      className="flex-1 bg-white px-6"
      style={{ paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }}
    >
      <StatusBar style="dark" />
      <View className="w-full max-w-md flex-1 self-center">
        <View className="flex-1 justify-center">
          <Animated.View
            entering={ZoomIn.springify().damping(14)}
            className="h-20 w-20 items-center justify-center self-center rounded-full bg-success-50"
          >
            <View className="h-14 w-14 items-center justify-center rounded-full bg-success-500">
              <Icon name="checkmark" size={32} color={colors.white} />
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.duration(400).delay(150)}>
            <Text
              weight="extrabold"
              className="mt-6 text-center text-[28px] leading-9 tracking-tight"
            >
              You&apos;re in, {firstName}!
            </Text>
            <Text className="mt-2 text-center text-[15px] leading-6 text-ink-500">
              Your account is ready. Here&apos;s your CBT ID.
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.duration(400).delay(250)}
            className="mt-8 overflow-hidden rounded-3xl"
          >
            <LinearGradient
              colors={gradients.brand}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 24 }}
            >
              <View className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
              <Text
                weight="bold"
                className="text-xs uppercase tracking-[1.5px] text-accent-300"
              >
                Your CBT ID
              </Text>
              <Text
                weight="extrabold"
                selectable
                className="mt-2 text-[26px] tracking-wider text-white"
              >
                {pendingSignup.displayId}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copy CBT ID"
                onPress={copyId}
                className="mt-5 flex-row items-center gap-2 self-start rounded-full bg-white/15 px-4 py-2 active:bg-white/25"
              >
                <Icon
                  name={copied ? "checkmark-circle" : "copy-outline"}
                  size={16}
                  color={colors.white}
                />
                <Text weight="semibold" className="text-sm text-white">
                  {copied ? "Copied" : "Copy ID"}
                </Text>
              </Pressable>
            </LinearGradient>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.duration(400).delay(350)}
            className="mt-6 gap-4 rounded-3xl bg-ink-50 p-5"
          >
            {TIPS.map((tip) => (
              <View key={tip.text} className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-white">
                  <Icon name={tip.icon} size={18} color={colors.primary[700]} />
                </View>
                <Text className="flex-1 text-sm leading-5 text-ink-700">
                  {tip.text}
                </Text>
              </View>
            ))}
          </Animated.View>
        </View>

        <Button
          label="Start learning"
          rightIcon="arrow-forward"
          onPress={finishSignup}
          className="mt-6"
        />
      </View>
    </View>
  );
}
