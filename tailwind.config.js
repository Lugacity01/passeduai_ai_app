const palette = require("./src/theme/palette.json");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // The app is light-only (app.json). "class" stops NativeWind on web from
  // crashing when the browser toggles a color-scheme class on <html>.
  darkMode: "class",
  theme: {
    extend: {
      // Semantic tokens shared with src/theme. Use these, not raw hex values.
      colors: palette,
      // React Native needs one family per weight, so pick weight via family.
      // Prefer the <Text weight="..."> component over these classes.
      fontFamily: {
        jakarta: ["PlusJakartaSans_400Regular"],
        "jakarta-medium": ["PlusJakartaSans_500Medium"],
        "jakarta-semibold": ["PlusJakartaSans_600SemiBold"],
        "jakarta-bold": ["PlusJakartaSans_700Bold"],
        "jakarta-extrabold": ["PlusJakartaSans_800ExtraBold"],
      },
    },
  },
  plugins: [],
};
