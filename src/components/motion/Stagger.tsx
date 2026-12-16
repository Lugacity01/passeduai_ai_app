import { Children, isValidElement, type ReactNode } from "react";
import Animated, { FadeInDown } from "react-native-reanimated";

interface StaggerProps {
  children: ReactNode;
  /** Wait before the first child, in ms. */
  delay?: number;
  /** Gap between children, in ms. */
  step?: number;
}

/**
 * Fades each child up into place, one after another. Wraps every child in
 * its own view, so use it inside column layouts only. Respects the
 * system's reduce-motion setting.
 */
export function Stagger({ children, delay = 0, step = 70 }: StaggerProps) {
  return Children.toArray(children)
    .filter(isValidElement)
    .map((child, index) => (
      <Animated.View
        key={child.key ?? index}
        entering={FadeInDown.duration(420).delay(delay + index * step)}
      >
        {child}
      </Animated.View>
    ));
}
