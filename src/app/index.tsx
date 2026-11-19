import { Redirect } from "expo-router";

import { useAuth } from "@/features/auth";

/** Entry point: send each user to the right place. */
export default function Index() {
  const { isAuthenticated } = useAuth();
  return <Redirect href={isAuthenticated ? "/home" : "/welcome"} />;
}
