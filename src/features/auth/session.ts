import { ApiError, api, setAuthHandlers } from "@/lib/api";

import { authStorage } from "./auth.storage";
import type { RefreshResponse, User } from "./auth.types";

/**
 * Owns the current session: the access token lives in memory for fast
 * access and is mirrored to SecureStore so it survives restarts.
 */
let accessToken: string | null = null;
let refreshInFlight: Promise<string> | null = null;
const endListeners = new Set<() => void>();

/** The server rejected the refresh token, so the user must log in again. */
function isSessionRejected(error: unknown) {
  return error instanceof ApiError && [400, 401, 403].includes(error.status);
}

async function end() {
  accessToken = null;
  await authStorage.clearSession().catch(() => {});
  endListeners.forEach((listener) => listener());
}

async function doRefresh(): Promise<string> {
  const refreshToken = await authStorage.getRefreshToken();
  if (!refreshToken) {
    await end();
    throw new ApiError(
      "Your session has expired. Please log in again.",
      401,
      null,
    );
  }

  try {
    const response = await api.post<RefreshResponse>(
      "/api/refresh",
      { refreshToken },
      { auth: false },
    );

    accessToken = response.accessToken;
    await authStorage.saveAccessToken(response.accessToken);
    if (response.refreshToken) {
      await authStorage.saveRefreshToken(response.refreshToken);
    }
    return response.accessToken;
  } catch (error) {
    if (isSessionRejected(error)) {
      await end();
      throw new ApiError(
        "Your session has expired. Please log in again.",
        401,
        error instanceof ApiError ? error.data : null,
      );
    }
    // Offline or server trouble: keep the session and let the caller retry.
    throw error;
  }
}

export const session = {
  getAccessToken: () => accessToken,

  /** Refreshes the access token; concurrent callers share one request. */
  refresh(): Promise<string> {
    refreshInFlight ??= doRefresh().finally(() => {
      refreshInFlight = null;
    });
    return refreshInFlight;
  },

  async start(
    tokens: { accessToken: string; refreshToken: string },
    user: User,
  ) {
    accessToken = tokens.accessToken;
    await Promise.all([
      authStorage.saveTokens(tokens.accessToken, tokens.refreshToken),
      authStorage.saveUser(user),
    ]);
  },

  /**
   * Loads a saved session at startup. Returns the saved user unless the
   * server definitively rejects the session; being offline keeps it.
   */
  async restore(): Promise<User | null> {
    const [storedAccessToken, refreshToken, user] = await Promise.all([
      authStorage.getAccessToken(),
      authStorage.getRefreshToken(),
      authStorage.getUser(),
    ]);

    if (!refreshToken || !user) {
      await authStorage.clearSession();
      return null;
    }

    accessToken = storedAccessToken;

    try {
      await session.refresh();
    } catch (error) {
      // doRefresh has already cleared storage when the server said no.
      if (isSessionRejected(error)) return null;
      // Network or server error: stay signed in; requests refresh lazily.
    }
    return user;
  },

  /** Some endpoints (e.g. saving the academic profile) issue a new token. */
  async setAccessToken(token: string) {
    accessToken = token;
    await authStorage.saveAccessToken(token);
  },

  /** Persists the latest copy of the user so restarts resume correctly. */
  saveUser(user: User) {
    return authStorage.saveUser(user);
  },

  end,

  /** Called whenever the session ends (logout or rejected refresh). */
  onEnd(listener: () => void) {
    endListeners.add(listener);
    return () => {
      endListeners.delete(listener);
    };
  },
};

setAuthHandlers({
  getAccessToken: session.getAccessToken,
  refreshAccessToken: session.refresh,
});
