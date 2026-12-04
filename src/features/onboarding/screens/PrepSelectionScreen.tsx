import { useMutation } from "@tanstack/react-query";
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
import { useAdvance } from "../useAdvance";

export function PrepSelectionScreen() {
  const { user } = useAuth();
  const advance = useAdvance();
  const [prepType, setPrepType] = useState<PrepType | null>(null);

  const saveMutation = useMutation({
    mutationFn: async (value: PrepType) => {
      if (!user) throw new Error("You're signed out. Please log in again.");
      return onboardingService.setPrepType(user, value);
    },
    onSuccess: advance,
  });

  const firstName = user?.fullName.split(" ")[0] ?? "there";

  return (
    <AuthShell
      eyebrow="Let's get you set up"
      title={`Welcome, ${firstName}!`}
      subtitle="What are you preparing for? You can change this later."
      onBack={null}
      footer={<SignOutLink />}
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
          label="Continue"
          rightIcon="arrow-forward"
          disabled={!prepType}
          loading={saveMutation.isPending}
          onPress={() => prepType && saveMutation.mutate(prepType)}
        />
      </View>
    </AuthShell>
  );
}
