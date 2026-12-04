import { Redirect } from "expo-router";

import { useAuth } from "@/features/auth";
import { getNextRoute } from "@/features/onboarding/routing";

/** Entry point: send each user to the right place. */
export default function Index() {
  const { user } = useAuth();
  return <Redirect href={user ? getNextRoute(user) : "/welcome"} />;
}
