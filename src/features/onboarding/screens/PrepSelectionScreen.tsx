import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { Button, ErrorBanner, OptionCard } from "@/components/ui";
import { useAuth } from "@/features/auth";
import type { PrepType } from "@/features/auth/auth.types";
import { AuthShell } from "@/features/auth/components/AuthShell";
import { getErrorMessage } from "@/lib/api";

import { SignOutLink } from "../components/SignOutLink";
import { PREP_OPTIONS } from "../constants";
import { onboardingService } from "../onboarding.service";
import { useAdvance, useEditMode } from "../useAdvance";

export function PrepSelectionScreen() {
  const { user } = useAuth();
  const advance = useAdvance();
  const editing = useEditMode();
  const current =
    user?.prepType === "JAMB" || user?.prepType === "POST_UTME"
      ? user.prepType
      : null;
  const [prepType, setPrepType] = useState<PrepType | null>(
    editing ? current : null,
  );

  const saveMutation = useMutation({
    mutationFn: async (value: PrepType) => {
      if (!user) throw new Error("You're signed out. Please log in again.");
      // Nothing changed: skip the request and just go back.
      if (value === current) return user;
      return onboardingService.setPrepType(user, value);
    },
    onSuccess: advance,
  });

  const firstName = user?.fullName.split(" ")[0] ?? "there";

  return (
    <AuthShell
      eyebrow={editing ? "Your studies" : "Let's get you set up"}
      title={editing ? "Change your exam" : `Welcome, ${firstName}!`}
      subtitle={
        editing
          ? "Switching takes you through the setup for the new exam."
          : "What are you preparing for? You can change this later."
      }
      onBack={editing ? () => router.back() : null}
      footer={editing ? undefined : <SignOutLink />}
    >
      <View className="gap-3">
        {PREP_OPTIONS.map((option) => (
          <OptionCard
            key={option.value}
            title={option.title}
            description={option.description}
            icon={option.icon}
            selected={prepType === option.value}
            onPress={() => setPrepType(option.value)}
          />
        ))}
      </View>

      <View className="mt-8 gap-4">
        <ErrorBanner
          message={
            saveMutation.error ? getErrorMessage(saveMutation.error) : null
          }
        />
        <Button
          label={editing && prepType === current ? "Done" : "Continue"}
          rightIcon="arrow-forward"
          disabled={!prepType}
          loading={saveMutation.isPending}
          onPress={() => prepType && saveMutation.mutate(prepType)}
        />
      </View>
    </AuthShell>
  );
}
