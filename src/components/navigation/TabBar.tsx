import type { BottomTabBarProps } from "expo-router/js-tabs";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, Text, type IconName } from "@/components/ui";
import { cn } from "@/lib/cn";
import { selectionHaptic } from "@/lib/haptics";
import { colors } from "@/theme";

/** Icon pairs (inactive, active) for each tab route. */
const TAB_ICONS: Record<string, [IconName, IconName]> = {
  home: ["home-outline", "home"],
  practice: ["document-text-outline", "document-text"],
  tutor: ["sparkles-outline", "sparkles"],
  progress: ["stats-chart-outline", "stats-chart"],
  profile: ["person-circle-outline", "person-circle"],
};

/** The app's bottom navigation: a pill highlights the current tab. */
export function TabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className="border-t border-ink-100 bg-white px-2 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 10) }}
    >
      {/* Phone-width row, centred on tablets and desktop web. */}
      <View className="w-full max-w-md flex-row self-center">
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const { options } = descriptors[route.key];
          const label =
            typeof options.title === "string" ? options.title : route.name;
          const [inactiveIcon, activeIcon] = TAB_ICONS[route.name] ?? [
            "ellipse-outline",
            "ellipse",
          ];

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              selectionHaptic();
              navigateToTab(route.key);
            }
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              className="flex-1 items-center gap-1 py-1"
            >
              <View
                className={cn(
                  "h-8 w-14 items-center justify-center rounded-full",
                  focused && "bg-primary-50",
                )}
              >
                <Icon
                  name={focused ? activeIcon : inactiveIcon}
                  size={21}
                  color={focused ? colors.primary[700] : colors.ink[400]}
                />
              </View>
              <Text
                weight={focused ? "bold" : "medium"}
                className={cn(
                  "text-[11px]",
                  focused ? "text-primary-700" : "text-ink-500",
                )}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
