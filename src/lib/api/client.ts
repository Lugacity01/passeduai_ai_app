import { env } from "@/config/env";

import { ApiError, NetworkError, messageFromResponse } from "./errors";

/**
 * Hooks the auth feature registers so the client can attach and renew the
 * access token without importing auth code (which would be circular).
 */
export interface AuthHandlers {
  getAccessToken: () => string | null;
  /** Gets a fresh access token. Must share one in-flight refresh. */
  refreshAccessToken: () => Promise<string>;
}

let authHandlers: AuthHandlers | null = null;

export function setAuthHandlers(handlers: AuthHandlers) {
  authHandlers = handlers;
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  /** Send the access token and refresh it on a 401. Defaults to true. */
  auth?: boolean;
};

type MethodOptions = Omit<RequestOptions, "body" | "method">;

async function send(
  url: string,
  init: RequestInit,
  headers: Headers,
  accessToken: string | null,
) {
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  } else {
    headers.delete("Authorization");
  }

  try {
    return await fetch(url, { ...init, headers });
  } catch (error) {
    throw new NetworkError(error);
  }
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request<T>(path: string, options: RequestOptions = {}) {
  const { body, auth = true, headers, ...init } = options;

  const url = `${env.apiUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const requestHeaders = new Headers(headers);
  requestHeaders.set("Accept", "application/json");

  const fetchInit: RequestInit = { ...init };
  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
    fetchInit.body = JSON.stringify(body);
  }

  const handlers = auth ? authHandlers : null;

  let response = await send(
    url,
    fetchInit,
    requestHeaders,
    handlers?.getAccessToken() ?? null,
  );

  // The access token is short-lived: renew it once and retry.
  if (response.status === 401 && handlers) {
    const freshToken = await handlers.refreshAccessToken();
    response = await send(url, fetchInit, requestHeaders, freshToken);
  }

  const data = await parseBody(response);

  if (!response.ok) {
    throw new ApiError(messageFromResponse(data), response.status, data);
  }

  return data as T;
}

export const api = {
  request,
  get: <T>(path: string, options?: MethodOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: MethodOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: MethodOptions) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: MethodOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: MethodOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
