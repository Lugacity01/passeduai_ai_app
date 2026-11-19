# PassEduAI mobile

The mobile app for [PassEduAI](https://www.passeduai.com): AI-powered CBT exam preparation for Nigerian students. It's built with Expo SDK 58, React Native, TypeScript, Expo Router and NativeWind.

## Get started

Requirements: Node.js 22.19+ (see `.nvmrc`) and pnpm 10 (`corepack enable` sets this up).

```sh
pnpm install
cp .env.example .env
pnpm start
```

Scan the QR code with Expo Go (phone and computer on the same Wi-Fi). `pnpm android` opens an Android emulator and `pnpm ios` opens the iOS simulator (macOS only).

## Configuration

| Variable              | Purpose                 |
| --------------------- | ----------------------- |
| `EXPO_PUBLIC_API_URL` | Base URL of the backend |

`EXPO_PUBLIC_` variables are inlined into the app bundle, so anyone can read them. Never put secrets in them. The app refuses to start if a required variable is missing.

## Scripts

| Command          | What it does                        |
| ---------------- | ----------------------------------- |
| `pnpm start`     | Start the Expo dev server           |
| `pnpm typecheck` | TypeScript check                    |
| `pnpm lint`      | ESLint (`eslint-config-expo`)       |
| `pnpm format`    | Prettier, with Tailwind class order |
| `pnpm check`     | Typecheck, lint and format check    |

Run `pnpm check` before committing.

## Project structure

```
src/
  app/              Routes (Expo Router, file-based). Keep these files thin.
    _layout.tsx     Providers, fonts and the auth guard
    index.tsx       Sends users to /home or /welcome
    welcome, login, signup, signup-success, forgot-password
                    Signed-out screens
    (app)/          Signed-in screens (/home)
  components/ui/    Design system: Text, Button, TextField, SegmentedControl,
                    OptionCard, Chip, Checkbox, ErrorBanner, Logo...
  theme/            palette.json (shared with Tailwind), gradients, fonts
  features/<name>/  Everything for one feature: screens, services, types, hooks
  lib/api/          HTTP client, error types, token refresh hook-in
  lib/              Cross-cutting helpers (query client, cn)
  config/env.ts     Typed, validated environment variables
```

Import from `src` with the `@/` alias, for example `import { Button } from "@/components/ui"`.

## Conventions

- **Styling**: use NativeWind `className` with the tokens from `src/theme/palette.json`: `primary` (brand indigo), `accent`, `ink` (text and neutrals), `success`, `danger` and `warning`. Where a prop needs a raw value (icons, gradients), import `colors` from `@/theme`. Never hard-code hex values.
- **Text**: use `Text` from `@/components/ui` with `weight="..."`. It applies the Plus Jakarta Sans font, which React Native needs as one font family per weight.
- **Animated views**: Reanimated's `Animated.View` accepts `className` because it's registered in `src/lib/nativewind-interop.ts`. Register any other third-party component there before styling it with classes.
- **Server data**: use TanStack Query (`useQuery` / `useMutation`) instead of hand-rolled loading state. The API client throws `ApiError` (the server replied with an error) or `NetworkError` (no response).
- **Auth**: `features/auth/session.ts` keeps the access token in memory and stores the session in SecureStore. API calls attach the token automatically, and on a 401 they refresh it once and retry. The user is logged out only when the server rejects the refresh token, so being offline keeps them signed in.
- **Routes**: add signed-in screens under `src/app/(app)/`. `Stack.Protected` in the root layout handles redirects.
- **Sign-in flow**: this mirrors the web app's API contract. Login accepts `{ displayId }`, `{ phone }` or `{ email, password }`. Sign-up generates the CBT ID on the device, sets the password to the phone number, and then calls `PATCH /api/user/prep-type`. The backend has no password reset, so the forgot-password screen points students to the password-free login methods and to support.

## Previewing on the web

`pnpm web` runs the app in a browser, which is handy for quick UI checks. Phones are still the real target, so always confirm changes in Expo Go.

## Dependency notes

At initialization, `npm audit` reported high-severity entries in Expo's tooling dependency chain (`node-forge`, `zod`). The forced fix it suggests would downgrade Expo, so don't run `audit fix --force`. Check for upstream fixes before release instead.
