import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";
import Animated, { FadeInDown, ZoomIn } from "react-native-reanimated";

import { Icon, Text, type IconName } from "@/components/ui";
import { colors, gradients } from "@/theme";

import { TabScreen } from "./TabScreen";

interface ComingSoonProps {
  title: string;
  subtitle: string;
  icon: IconName;
  headline: string;
  features: { icon: IconName; title: string; body: string }[];
}

/** Placeholder for a tab whose feature isn't in the app yet. */
export function ComingSoon({
  title,
  subtitle,
  icon,
  headline,
  features,
}: ComingSoonProps) {
  return (
    <TabScreen title={title} subtitle={subtitle} animate={false}>
      <Animated.View
        entering={ZoomIn.springify().damping(16)}
        className="overflow-hidden rounded-3xl"
      >
        <LinearGradient
          colors={gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ padding: 24, alignItems: "center" }}
        >
          <View className="absolute -left-10 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <View className="absolute -bottom-12 -right-6 h-32 w-32 rounded-full bg-accent-400/15" />
          <View className="h-20 w-20 items-center justify-center rounded-[26px] border border-white/25 bg-white/15">
            <Icon name={icon} size={38} color={colors.white} />
          </View>
          <View className="mt-4 rounded-full bg-white/15 px-3 py-1">
            <Text
              weight="bold"
              className="text-[11px] uppercase tracking-[1.5px] text-accent-300"
            >
              Coming soon
            </Text>
          </View>
          <Text
            weight="extrabold"
            className="mt-3 text-center text-[22px] leading-7 tracking-tight text-white"
          >
            {headline}
          </Text>
        </LinearGradient>
      </Animated.View>

      <View className="gap-3">
        {features.map((feature, index) => (
          <Animated.View
            key={feature.title}
            entering={FadeInDown.duration(350).delay(120 + index * 80)}
            className="flex-row gap-4 rounded-3xl border border-ink-100 bg-white p-4"
          >
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-primary-50">
              <Icon name={feature.icon} size={21} color={colors.primary[700]} />
            </View>
            <View className="flex-1 gap-0.5">
              <Text weight="bold" className="text-[15px]">
                {feature.title}
              </Text>
              <Text className="text-[13px] leading-5 text-ink-500">
                {feature.body}
              </Text>
            </View>
          </Animated.View>
        ))}
      </View>

      <Text className="text-center text-xs leading-5 text-ink-400">
        Until then, everything is available on passeduai.com.
      </Text>
    </TabScreen>
  );
}
