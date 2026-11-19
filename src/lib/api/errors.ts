const FALLBACK_MESSAGE = "Something went wrong. Please try again.";

/** The server answered with a non-2xx status. */
export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/** The request never got a response (offline, DNS failure, timeout). */
export class NetworkError extends Error {
  constructor(cause?: unknown) {
    super("Can't reach the server. Check your internet connection.");
    this.name = "NetworkError";
    this.cause = cause;
  }
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : FALLBACK_MESSAGE;
}

export function messageFromResponse(data: unknown): string {
  if (typeof data === "object" && data !== null) {
    if ("message" in data && typeof data.message === "string") {
      return data.message;
    }
    if ("error" in data && typeof data.error === "string") {
      return data.error;
    }
  }
  return FALLBACK_MESSAGE;
}
