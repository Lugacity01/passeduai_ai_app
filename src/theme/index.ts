import palette from "./palette.json";

/**
 * Raw colour values for props that can't take a className
 * (icons, gradients, placeholder colours). Same source as tailwind.config.js.
 */
export const colors = {
  ...palette,
  white: "#FFFFFF",
} as const;

export const gradients = {
  brand: [palette.primary[950], palette.primary[700], palette.primary[500]],
} as const;
