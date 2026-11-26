import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Mask,
  Rect,
  Stop,
} from "react-native-svg";

import { Icon } from "@/components/ui/Icon";
import { Text } from "@/components/ui/Text";
import { cn } from "@/lib/cn";
import { colors, gradients } from "@/theme";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const TILE_SIZE = 76;
/** How long the logo build runs before the iris may open. */
const BUILD_MS = 1400;
const IRIS_MS = 700;
const LETTERS = ["P", "a", "s", "s", "E", "d", "u", "A", "I"];
const ACCENT_FROM = 7; // "AI" in the accent colour

function Letter({
  char,
  index,
  accent,
  instant,
}: {
  char: string;
  index: number;
  accent: boolean;
  instant: boolean;
}) {
  const progress = useSharedValue(instant ? 1 : 0);

  useEffect(() => {
    if (instant) return;
    progress.value = withDelay(
      350 + index * 45,
      withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }),
    );
  }, [index, instant, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: (1 - progress.value) * 10 }],
  }));

  return (
    <Animated.View style={style}>
      <Text
        weight="extrabold"
        className={cn(
          "text-[28px] tracking-tight",
          accent ? "text-accent-300" : "text-white",
        )}
      >
        {char}
      </Text>
    </Animated.View>
  );
}

interface AnimatedSplashProps {
  /** True once fonts and the saved session have loaded. */
  ready: boolean;
  /** Called after the iris has fully opened; unmount the splash then. */
  onFinish: () => void;
}

/**
 * Launch animation: the logo springs in and the wordmark builds, then a
 * circle opens out of the logo to reveal the app underneath.
 */
export function AnimatedSplash({ ready, onFinish }: AnimatedSplashProps) {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const [built, setBuilt] = useState(reduceMotion);
  const opened = useRef(false);

  const cx = width / 2;
  const cy = height / 2;
  const coverRadius = Math.hypot(width, height) / 2 + 24;

  const tile = useSharedValue(reduceMotion ? 1 : 0);
  const bar = useSharedValue(reduceMotion ? 1 : 0);
  const content = useSharedValue(1);
  const hole = useSharedValue(0);
  const overlay = useSharedValue(1);

  // Logo build.
  useEffect(() => {
    if (reduceMotion) return;
    tile.value = withSpring(1, { damping: 11, stiffness: 140, mass: 0.9 });
    bar.value = withDelay(
      500,
      withTiming(0.85, { duration: 900, easing: Easing.out(Easing.quad) }),
    );
    const timer = setTimeout(() => setBuilt(true), BUILD_MS);
    return () => clearTimeout(timer);
  }, [bar, reduceMotion, tile]);

  // Open the iris once the app is ready and the build has played.
  useEffect(() => {
    if (!ready || !built || opened.current) return;
    opened.current = true;

    if (reduceMotion) {
      overlay.value = withTiming(0, { duration: 250 }, (finished) => {
        if (finished) runOnJS(onFinish)();
      });
      return;
    }

    bar.value = withTiming(1, { duration: 180 });
    content.value = withDelay(
      150,
      withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }),
    );
    hole.value = withDelay(
      200,
      withTiming(
        coverRadius,
        { duration: IRIS_MS, easing: Easing.bezier(0.7, 0, 0.3, 1) },
        (finished) => {
          if (finished) runOnJS(onFinish)();
        },
      ),
    );
  }, [
    bar,
    built,
    content,
    coverRadius,
    hole,
    onFinish,
    overlay,
    ready,
    reduceMotion,
  ]);

  const tileStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, tile.value * 1.5) * content.value,
    transform: [
      { scale: tile.value * (0.85 + 0.15 * content.value) },
      { rotate: `${(1 - tile.value) * -25}deg` },
    ],
  }));
  const belowStyle = useAnimatedStyle(() => ({ opacity: content.value }));
  const barStyle = useAnimatedStyle(() => ({ width: `${bar.value * 100}%` }));
  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlay.value }));
  const holeProps = useAnimatedProps(() => ({ r: hole.value }));
  const ringProps = useAnimatedProps(() => ({
    r: hole.value,
    strokeOpacity: hole.value > 0 ? 0.9 * (1 - hole.value / coverRadius) : 0,
  }));

  const [from, mid, to] = gradients.brand;

  return (
    <Animated.View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, overlayStyle]}
      // Swap the static native splash for this one on its first frame.
      onLayout={() => SplashScreen.hideAsync().catch(() => {})}
    >
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="splashBrand" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="0.5" stopColor={mid} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
          <Mask
            id="splashIris"
            x="0"
            y="0"
            width={width}
            height={height}
            maskUnits="userSpaceOnUse"
          >
            <Rect width={width} height={height} fill="white" />
            <AnimatedCircle
              cx={cx}
              cy={cy}
              fill="black"
              animatedProps={holeProps}
            />
          </Mask>
        </Defs>
        <Rect
          width={width}
          height={height}
          fill="url(#splashBrand)"
          mask="url(#splashIris)"
        />
        <AnimatedCircle
          cx={cx}
          cy={cy}
          fill="none"
          stroke={colors.accent[300]}
          strokeWidth={3}
          animatedProps={ringProps}
        />
      </Svg>

      {/* Logo tile sits exactly at the iris centre. */}
      <Animated.View
        style={[
          {
            position: "absolute",
            left: cx - TILE_SIZE / 2,
            top: cy - TILE_SIZE / 2,
            width: TILE_SIZE,
            height: TILE_SIZE,
          },
          tileStyle,
        ]}
        className="items-center justify-center rounded-[24px] border border-white/25 bg-white/15"
      >
        <Icon name="school" size={38} color={colors.white} />
      </Animated.View>

      <Animated.View
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            top: cy + TILE_SIZE / 2 + 22,
          },
          belowStyle,
        ]}
        className="items-center"
      >
        <View className="flex-row">
          {LETTERS.map((char, index) => (
            <Letter
              key={index}
              char={char}
              index={index}
              accent={index >= ACCENT_FROM}
              instant={reduceMotion}
            />
          ))}
        </View>
        <View className="mt-6 h-[3px] w-24 overflow-hidden rounded-full bg-white/15">
          <Animated.View
            style={barStyle}
            className="h-full rounded-full bg-accent-300"
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
}
