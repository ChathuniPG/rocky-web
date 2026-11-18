import type { TranslationKey } from "@/i18n/translate";

/*
 * Google sign-in failures (FR-AUTH-09, FR-AUTH-11). The API's callback never
 * answers with JSON; it redirects to /login?error=<reason> (design.md 3.8), and
 * /login turns that into a toast.
 */

/** The query parameter the API's Google callback sets on /login. */
export const GOOGLE_ERROR_PARAM = "error";

/** How a Google sign-in failure is shown. */
export type GoogleSignInErrorToast = {
  /** Message to show (a translation key). */
  messageKey: Extract<TranslationKey, `auth.google.errors.${string}`>;
  /** How long the toast stays, in milliseconds. */
  durationMs: number;
};

// The "log in with your password" case asks the user to act, so it stays longer.
const ERROR_TOASTS: Record<string, GoogleSignInErrorToast> = {
  google: { messageKey: "auth.google.errors.failed", durationMs: 6_000 },
  google_account_exists: { messageKey: "auth.google.errors.accountExists", durationMs: 10_000 },
};

/**
 * The toast for the `error` value on /login, or null when there is nothing to
 * show. Unknown values are ignored, so a hand-edited URL can't show anything
 * but the two known messages.
 */
export function googleSignInErrorToast(
  value: string | null | undefined,
): GoogleSignInErrorToast | null {
  if (!value || !Object.hasOwn(ERROR_TOASTS, value)) return null;
  return ERROR_TOASTS[value] ?? null;
}

/**
 * `search` (e.g. location.search) without the parameter `name`, keeping every
 * other parameter such as `next`. Returns "" when nothing is left, otherwise a
 * string starting with "?".
 */
export function withoutSearchParam(search: string, name: string): string {
  const params = new URLSearchParams(search);
  params.delete(name);
  const rest = params.toString();
  return rest ? `?${rest}` : "";
}
