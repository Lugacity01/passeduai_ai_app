import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import { BackHandler, View, type TextInputInstance } from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import {
  Button,
  Checkbox,
  Chip,
  ErrorBanner,
  OptionCard,
  Text,
  TextField,
} from "@/components/ui";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";

import { useAuth } from "../AuthProvider";
import type { SignupTrack } from "../auth.types";
import { AuthShell } from "../components/AuthShell";
import { InlineLink } from "../components/InlineLink";
import { DEPARTMENTS, LEGAL_URLS, TRACKS, UNIVERSITIES } from "../constants";
import {
  normalizePhone,
  validateEmail,
  validateFullName,
  validatePhone,
} from "../validation";

type Step = 1 | 2;

type DetailErrors = {
  fullName?: string | null;
  email?: string | null;
  phone?: string | null;
  terms?: boolean;
};

function StepDots({ step }: { step: Step }) {
  return (
    <View className="mb-6 flex-row gap-2">
      {[1, 2].map((dot) => (
        <View
          key={dot}
          className={cn(
            "h-1.5 flex-1 rounded-full",
            dot <= step ? "bg-primary-700" : "bg-ink-100",
          )}
        />
      ))}
    </View>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <Text weight="bold" className="mb-3 text-sm text-ink-700">
      {children}
    </Text>
  );
}

export function SignupScreen() {
  const { signup } = useAuth();
  const emailRef = useRef<TextInputInstance>(null);
  const phoneRef = useRef<TextInputInstance>(null);

  const [step, setStep] = useState<Step>(1);
  const [track, setTrack] = useState<SignupTrack | null>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [university, setUniversity] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<DetailErrors>({});

  const signupMutation = useMutation({
    mutationFn: signup,
    onSuccess: () => router.replace("/signup-success"),
  });
  const isSubmitting = signupMutation.isPending;

  const trackComplete =
    (track === "student_jamb" && department !== null) ||
    (track === "student_post_utme" && university !== null);

  // Android back on step 2 returns to step 1 instead of leaving.
  useEffect(() => {
    if (step !== 2) return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        setStep(1);
        return true;
      },
    );
    return () => subscription.remove();
  }, [step]);

  const chooseTrack = (next: SignupTrack) => {
    setTrack(next);
    setDepartment(null);
    setUniversity(null);
  };

  const clearError = (field: keyof DetailErrors) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: null }));
  };

  const handleSubmit = () => {
    if (isSubmitting || !track) return;

    const nextErrors: DetailErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone),
      terms: !acceptedTerms,
    };
    setErrors(nextErrors);
    if (
      nextErrors.fullName ||
      nextErrors.email ||
      nextErrors.phone ||
      nextErrors.terms
    ) {
      return;
    }

    signupMutation.mutate({
      track,
      department: department ?? undefined,
      targetUniversity: university ?? undefined,
      fullName,
      email,
      phone,
    });
  };

  return (
    <AuthShell
      eyebrow={`Step ${step} of 2`}
      title={step === 1 ? "What are you preparing for?" : "Tell us about you"}
      subtitle={
        step === 1
          ? "We'll set up the right exams and questions for you."
          : "Just a few details to create your account."
      }
      onBack={step === 2 ? () => setStep(1) : undefined}
      footer={
        <InlineLink
          prompt="Already have an account?"
          action="Log in"
          onPress={() => router.replace("/login")}
        />
      }
    >
      <StepDots step={step} />

      {step === 1 ? (
        <Animated.View key="step-1" entering={FadeIn.duration(250)}>
          <SectionLabel>Your exam</SectionLabel>
          <View className="gap-3">
            {TRACKS.map((option) => (
              <OptionCard
                key={option.value}
                title={option.title}
                description={option.description}
                icon={option.icon}
                selected={track === option.value}
                onPress={() => chooseTrack(option.value)}
              />
            ))}
          </View>

          {track === "student_jamb" ? (
            <Animated.View entering={FadeInDown.duration(300)} className="mt-7">
              <SectionLabel>Your department</SectionLabel>
              <View className="flex-row gap-3">
                {DEPARTMENTS.map((option) => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    selected={department === option.value}
                    onPress={() => setDepartment(option.value)}
                    className="flex-1"
                  />
                ))}
              </View>
            </Animated.View>
          ) : null}

          {track === "student_post_utme" ? (
            <Animated.View entering={FadeInDown.duration(300)} className="mt-7">
              <SectionLabel>Your target university</SectionLabel>
              <View className="gap-2.5">
                {UNIVERSITIES.map((option) => (
                  <OptionCard
                    key={option.value}
                    title={option.value}
                    description={option.name}
                    selected={university === option.value}
                    onPress={() => setUniversity(option.value)}
                  />
                ))}
              </View>
            </Animated.View>
          ) : null}

          <Button
            label="Continue"
            rightIcon="arrow-forward"
            disabled={!trackComplete}
            onPress={() => setStep(2)}
            className="mt-8"
          />
        </Animated.View>
      ) : (
        <Animated.View
          key="step-2"
          entering={FadeIn.duration(250)}
          className="gap-5"
        >
          <TextField
            label="Full name"
            icon="person-outline"
            value={fullName}
            onChangeText={(text) => {
              setFullName(text);
              clearError("fullName");
            }}
            placeholder="Adaeze Okafor"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => emailRef.current?.focus()}
            editable={!isSubmitting}
            error={errors.fullName}
          />
          <TextField
            ref={emailRef}
            label="Email address"
            icon="mail-outline"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              clearError("email");
            }}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => phoneRef.current?.focus()}
            editable={!isSubmitting}
            error={errors.email}
          />
          <TextField
            ref={phoneRef}
            label="Phone number"
            icon="call-outline"
            value={phone}
            onChangeText={(text) => {
              setPhone(normalizePhone(text));
              clearError("phone");
            }}
            placeholder="08012345678"
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            editable={!isSubmitting}
            error={errors.phone}
            hint="Your CBT ID is made from this number"
          />

          <Checkbox
            checked={acceptedTerms}
            onChange={(checked) => {
              setAcceptedTerms(checked);
              clearError("terms");
            }}
            error={errors.terms}
            accessibilityLabel="I agree to the Terms and Privacy Policy"
          >
            <Text
              className={cn(
                "text-sm leading-5",
                errors.terms ? "text-danger-600" : "text-ink-600",
              )}
            >
              I agree to the{" "}
              <Text
                weight="bold"
                className="text-sm text-primary-700"
                onPress={() => WebBrowser.openBrowserAsync(LEGAL_URLS.terms)}
              >
                Terms
              </Text>{" "}
              and{" "}
              <Text
                weight="bold"
                className="text-sm text-primary-700"
                onPress={() => WebBrowser.openBrowserAsync(LEGAL_URLS.privacy)}
              >
                Privacy Policy
              </Text>
            </Text>
          </Checkbox>

          <View className="mt-3 gap-4">
            <ErrorBanner
              message={
                signupMutation.error
                  ? getErrorMessage(signupMutation.error)
                  : null
              }
            />
            <Button
              label="Create account"
              onPress={handleSubmit}
              loading={isSubmitting}
            />
          </View>
        </Animated.View>
      )}
    </AuthShell>
  );
}
