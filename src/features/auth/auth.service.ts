import { api } from "@/lib/api";

import { authStorage } from "./auth.storage";
import type {
  AuthResponse,
  LoginCredentials,
  PrepType,
  SignupForm,
  SignupPayload,
  SignupResult,
  User,
} from "./auth.types";
import { session } from "./session";
import { buildDisplayId } from "./validation";

export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    const response = await api.post<AuthResponse>("/api/login", credentials, {
      auth: false,
    });

    await session.start(response, response.user);
    return response.user;
  },

  /**
   * Creates a student account the same way the web app does, then records
   * the prep track. The password is the phone number, as on the web.
   */
  async signup(form: SignupForm): Promise<SignupResult> {
    const prepType: PrepType =
      form.track === "student_post_utme" ? "POST_UTME" : "JAMB";
    const displayId = buildDisplayId(
      form.phone,
      form.track,
      form.targetUniversity,
    );

    const payload: SignupPayload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone,
      password: form.phone,
      role: "student",
      department: prepType === "JAMB" ? form.department : undefined,
      displayId,
    };

    const response = await api.post<AuthResponse>("/api/signup", payload, {
      auth: false,
    });
    await session.start(response, response.user);

    let user = response.user;
    try {
      await api.patch("/api/user/prep-type", { prepType });
      user = { ...user, prepType };
      await authStorage.saveUser(user);
    } catch {
      // Not fatal: the student can still pick their track during onboarding.
    }

    return { user, displayId: user.displayId || displayId };
  },

  /** Ends the session locally, even if the server can't be reached. */
  async logout(): Promise<void> {
    const refreshToken = await authStorage.getRefreshToken();

    if (refreshToken) {
      await api
        .post("/api/logout", { refreshToken }, { auth: false })
        .catch(() => {});
    }

    await session.end();
  },
};
