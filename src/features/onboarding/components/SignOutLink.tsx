import { useMutation } from "@tanstack/react-query";

import { useAuth } from "@/features/auth";
import { InlineLink } from "@/features/auth/components/InlineLink";

/** Lets someone who signed in with the wrong account get out of onboarding. */
export function SignOutLink() {
  const { user, logout } = useAuth();
  const logoutMutation = useMutation({ mutationFn: logout });
  const firstName = user?.fullName.split(" ")[0];

  return (
    <InlineLink
      prompt={firstName ? `Not ${firstName}?` : "Wrong account?"}
      action={logoutMutation.isPending ? "Logging out…" : "Log out"}
      onPress={() => {
        if (!logoutMutation.isPending) logoutMutation.mutate();
      }}
    />
  );
}
