import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { cn } from "@/lib/cn";

const weights = {
  regular: "font-jakarta",
  medium: "font-jakarta-medium",
  semibold: "font-jakarta-semibold",
  bold: "font-jakarta-bold",
  extrabold: "font-jakarta-extrabold",
} as const;

export type TextWeight = keyof typeof weights;

export interface TextProps extends RNTextProps {
  weight?: TextWeight;
  className?: string;
}

/** App text: brand font, default ink colour. Use instead of RN's Text. */
export function Text({ weight = "regular", className, ...props }: TextProps) {
  return (
    <RNText
      className={cn("text-base text-ink-900", weights[weight], className)}
      {...props}
    />
  );
}
