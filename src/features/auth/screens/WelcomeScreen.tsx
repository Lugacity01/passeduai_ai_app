import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, Icon, Logo, Text, type IconName } from "@/components/ui";
import { colors, gradients } from "@/theme";

const FEATURES: { icon: IconName; title: string; body: string }[] = [
  {
    icon: "desktop-outline",
    title: "Real CBT practice",
    body: "JAMB and Post-UTME exams that feel like the real thing",
  },
  {
    icon: "sparkles-outline",
    title: "An AI tutor",
    body: "Clear explanations for every question you miss",
  },
  {
    icon: "trending-up-outline",
    title: "Know your score",
    body: "See your weak topics and how ready you are",
  },
];

export function WelcomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1">
      <StatusBar style="light" />
      <LinearGradient
        colors={gradients.brand}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
      />
      <View className="absolute -right-24 -top-16 h-80 w-80 rounded-full bg-white/5" />
      <View className="absolute -left-20 bottom-40 h-64 w-64 rounded-full bg-accent-400/10" />

      <View
        className="flex-1 px-6"
        style={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 24,
        }}
      >
        <View className="w-full max-w-md flex-1 self-center">
          <Animated.View entering={FadeInDown.duration(500)}>
            <Logo tone="light" />
          </Animated.View>

          <View className="flex-1 justify-center">
            <Animated.View entering={FadeInDown.duration(500).delay(100)}>
              <View className="mb-5 flex-row items-center gap-2 self-start rounded-full border border-white/20 bg-white/10 px-3 py-1.5">
                <Icon
                  name="gift-outline"
                  size={14}
                  color={colors.accent[300]}
                />
                <Text weight="semibold" className="text-xs text-white">
                  7-day free trial
                </Text>
              </View>

              <Text
                weight="extrabold"
                className="text-[36px] leading-[44px] tracking-tight text-white"
              >
                Pass your exams with{" "}
                <Text
                  weight="extrabold"
                  className="text-[36px] leading-[44px] text-accent-300"
                >
                  smarter
                </Text>{" "}
                AI prep
              </Text>
              <Text className="mt-4 text-base leading-6 text-white/70">
                Join 15,000+ Nigerian students preparing for JAMB and Post-UTME.
              </Text>
            </Animated.View>

            <View className="mt-10 gap-5">
              {FEATURES.map((feature, index) => (
                <Animated.View
                  key={feature.title}
                  entering={FadeInDown.duration(500).delay(200 + index * 90)}
                  className="flex-row items-center gap-4"
                >
                  <View className="h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                    <Icon name={feature.icon} size={22} color={colors.white} />
                  </View>
                  <View className="flex-1">
                    <Text weight="bold" className="text-[15px] text-white">
                      {feature.title}
                    </Text>
                    <Text className="text-[13px] leading-5 text-white/60">
                      {feature.body}
                    </Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </View>

          <Animated.View
            entering={FadeInUp.duration(500).delay(450)}
            className="gap-3"
          >
            <Button
              label="Create free account"
              variant="light"
              rightIcon="arrow-forward"
              onPress={() => router.push("/signup")}
            />
            <Button
              label="I already have an account"
              variant="outlineLight"
              onPress={() => router.push("/login")}
            />
          </Animated.View>
        </View>
      </View>
    </View>
  );
}
