import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, Logo, Text } from "@/components/ui";
import { colors, gradients } from "@/theme";

interface AuthShellProps {
  title: string;
  subtitle?: string;
  /** Small label above the title, e.g. "Step 1 of 2". */
  eyebrow?: string;
  /**
   * Override the back button. Defaults to going back, or to /welcome.
   * Pass null to hide it (e.g. the first onboarding step).
   */
  onBack?: (() => void) | null;
  children: ReactNode;
  footer?: ReactNode;
}

/** Brand gradient header with a white sheet for the form. */
export function AuthShell({
  title,
  subtitle,
  eyebrow,
  onBack,
  children,
  footer,
}: AuthShellProps) {
  const insets = useSafeAreaInsets();
  const goBack =
    onBack === null
      ? null
      : (onBack ??
        (() =>
          router.canGoBack() ? router.back() : router.replace("/welcome")));

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
      <LinearGradient
        colors={gradients.brand}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 420 }}
      />
      {/* Soft decorative shapes */}
      <View className="absolute -right-16 -top-10 h-56 w-56 rounded-full bg-white/5" />
      <View className="absolute right-10 top-36 h-24 w-24 rounded-full bg-accent-400/10" />

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="grow"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View className="px-6 pb-9" style={{ paddingTop: insets.top + 12 }}>
            <View className="h-11 flex-row items-center justify-between">
              {goBack ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Go back"
                  hitSlop={8}
                  onPress={goBack}
                  className="h-11 w-11 items-center justify-center rounded-full bg-white/10 active:bg-white/20"
                >
                  <Icon name="arrow-back" size={22} color={colors.white} />
                </Pressable>
              ) : (
                <View />
              )}
              <Logo tone="light" showWordmark={false} />
            </View>

            <Animated.View
              key={title}
              entering={FadeInDown.duration(350)}
              className="mt-8 gap-2"
            >
              {eyebrow ? (
                <Text
                  weight="bold"
                  className="text-xs uppercase tracking-[1.5px] text-accent-300"
                >
                  {eyebrow}
                </Text>
              ) : null}
              <Text
                weight="extrabold"
                className="text-[30px] leading-[38px] tracking-tight text-white"
              >
                {title}
              </Text>
              {subtitle ? (
                <Text className="text-[15px] leading-6 text-white/70">
                  {subtitle}
                </Text>
              ) : null}
            </Animated.View>
          </View>

          <View
            className="grow rounded-t-[32px] bg-white px-6 pt-8"
            style={{ paddingBottom: insets.bottom + 24 }}
          >
            <View className="w-full max-w-md grow self-center">
              <View className="grow">{children}</View>
              {footer ? <View className="mt-8">{footer}</View> : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
