import { useMutation } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { Pressable, View, type TextInputInstance } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import {
  Button,
  ErrorBanner,
  Icon,
  SegmentedControl,
  Text,
  TextField,
} from "@/components/ui";
import { getErrorMessage } from "@/lib/api";
import { colors } from "@/theme";

import { useAuth } from "../AuthProvider";
import type { LoginCredentials, LoginMethod } from "../auth.types";
import { AuthShell } from "../components/AuthShell";
import { InlineLink } from "../components/InlineLink";
import {
  normalizeCbtId,
  normalizePhone,
  validateCbtId,
  validateEmail,
  validatePhone,
} from "../validation";

const METHODS = [
  { value: "cbtid", label: "CBT ID" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
] as const satisfies readonly { value: LoginMethod; label: string }[];

function isLoginMethod(value: unknown): value is LoginMethod {
  return METHODS.some((method) => method.value === value);
}

type FieldErrors = { identifier?: string | null; password?: string | null };

export function LoginScreen() {
  const { login } = useAuth();
  const params = useLocalSearchParams<{ method?: string }>();
  const passwordRef = useRef<TextInputInstance>(null);

  const [method, setMethod] = useState<LoginMethod>(
    isLoginMethod(params.method) ? params.method : "cbtid",
  );
  const [cbtId, setCbtId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const loginMutation = useMutation({ mutationFn: login });
  const isSubmitting = loginMutation.isPending;

  const changeMethod = (next: LoginMethod) => {
    setMethod(next);
    setErrors({});
    loginMutation.reset();
  };

  const handleLogin = () => {
    if (isSubmitting) return;

    let credentials: LoginCredentials;
    let fieldErrors: FieldErrors;

    if (method === "email") {
      fieldErrors = {
        identifier: validateEmail(email),
        password: password ? null : "Enter your password.",
      };
      credentials = { email: email.trim().toLowerCase(), password };
    } else if (method === "phone") {
      fieldErrors = { identifier: validatePhone(phone) };
      credentials = { phone };
    } else {
      fieldErrors = { identifier: validateCbtId(cbtId) };
      credentials = { displayId: cbtId };
    }

    setErrors(fieldErrors);
    if (fieldErrors.identifier || fieldErrors.password) return;

    loginMutation.mutate(credentials);
  };

  const clearError = (field: keyof FieldErrors) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: null }));
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to pick up where you left off."
      footer={
        <InlineLink
          prompt="New to PassEduAI?"
          action="Create an account"
          onPress={() => router.replace("/signup")}
        />
      }
    >
      <SegmentedControl
        options={METHODS}
        value={method}
        onChange={changeMethod}
      />

      <Animated.View
        key={method}
        entering={FadeIn.duration(250)}
        className="mt-6 gap-5"
      >
        {method === "cbtid" ? (
          <TextField
            label="CBT ID"
            icon="id-card-outline"
            value={cbtId}
            onChangeText={(text) => {
              setCbtId(normalizeCbtId(text));
              clearError("identifier");
            }}
            placeholder="CBTNG12345678"
            autoCapitalize="characters"
            autoCorrect={false}
            autoComplete="username"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
            editable={!isSubmitting}
            error={errors.identifier}
            hint="Looks like CBTNG12345678 or UNILAG/2026/12345"
          />
        ) : null}

        {method === "phone" ? (
          <TextField
            label="Phone number"
            icon="call-outline"
            value={phone}
            onChangeText={(text) => {
              setPhone(normalizePhone(text));
              clearError("identifier");
            }}
            placeholder="08012345678"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            returnKeyType="go"
            onSubmitEditing={handleLogin}
            editable={!isSubmitting}
            error={errors.identifier}
            hint="Use the number you signed up with"
          />
        ) : null}

        {method === "email" ? (
          <>
            <TextField
              label="Email address"
              icon="mail-outline"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError("identifier");
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => passwordRef.current?.focus()}
              editable={!isSubmitting}
              error={errors.identifier}
            />

            <TextField
              ref={passwordRef}
              label="Password"
              icon="lock-closed-outline"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError("password");
              }}
              placeholder="Enter your password"
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
              editable={!isSubmitting}
              error={errors.password}
              accessory={
                <Pressable
                  onPress={() => setShowPassword((current) => !current)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? "Hide password" : "Show password"
                  }
                  hitSlop={10}
                >
                  <Icon
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.ink[500]}
                  />
                </Pressable>
              }
            />
          </>
        ) : null}
      </Animated.View>

      <Pressable
        accessibilityRole="link"
        hitSlop={8}
        onPress={() => router.push("/forgot-password")}
        className="mt-4 self-end"
      >
        <Text weight="semibold" className="text-sm text-primary-700">
          Forgot password?
        </Text>
      </Pressable>

      <View className="mt-6 gap-4">
        <ErrorBanner
          message={
            loginMutation.error ? getErrorMessage(loginMutation.error) : null
          }
        />
        <Button
          label="Log in"
          onPress={handleLogin}
          loading={isSubmitting}
          rightIcon="arrow-forward"
        />
      </View>
    </AuthShell>
  );
}
