import { cssInterop } from "nativewind";
import Animated from "react-native-reanimated";

// NativeWind only styles React Native's own components out of the box.
// Register Reanimated's views so `className` works on them too.
cssInterop(Animated.View, { className: "style" });
