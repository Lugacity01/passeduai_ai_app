import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { queryClient } from "@/lib/query-client";

import { authService } from "./auth.service";
import type {
  LoginCredentials,
  SignupForm,
  SignupResult,
  User,
} from "./auth.types";
import { session } from "./session";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  /**
   * Creates the account and signs in, but keeps the user on the auth screens
   * (so they can see their CBT ID) until `finishSignup` is called.
   */
  signup: (form: SignupForm) => Promise<SignupResult>;
  pendingSignup: SignupResult | null;
  finishSignup: () => void;
  /** Replaces the signed-in user (and persists it) after a profile change. */
  updateUser: (user: User) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [pendingSignup, setPendingSignup] = useState<SignupResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    session
      .restore()
      .catch(() => null)
      .then((restoredUser) => {
        if (!isMounted) return;
        setUser(restoredUser);
        setIsLoading(false);

        // The saved copy may be stale (e.g. onboarding finished on the web).
        // Refresh it quietly; the app works fine with the old copy meanwhile.
        if (restoredUser) {
          authService
            .fetchProfile(restoredUser)
            .then(async (fresh) => {
              if (!isMounted || !fresh) return;
              await session.saveUser(fresh);
              setUser((current) => (current ? fresh : current));
            })
            .catch(() => {});
        }
      });

    // Whenever the session ends, drop the user and every cached query.
    const unsubscribe = session.onEnd(() => {
      setUser(null);
      setPendingSignup(null);
      queryClient.clear();
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const login = useCallback(async (credentials: LoginCredentials) => {
    const authenticatedUser = await authService.login(credentials);
    setUser(authenticatedUser);
    return authenticatedUser;
  }, []);

  const signup = useCallback(async (form: SignupForm) => {
    const result = await authService.signup(form);
    setPendingSignup(result);
    return result;
  }, []);

  const finishSignup = useCallback(() => {
    if (!pendingSignup) return;
    setUser(pendingSignup.user);
    setPendingSignup(null);
  }, [pendingSignup]);

  const updateUser = useCallback(async (next: User) => {
    setUser(next);
    await session.saveUser(next);
  }, []);

  const logout = useCallback(() => authService.logout(), []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      login,
      signup,
      pendingSignup,
      finishSignup,
      updateUser,
      logout,
    }),
    [
      user,
      isLoading,
      login,
      signup,
      pendingSignup,
      finishSignup,
      updateUser,
      logout,
    ],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = use(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
