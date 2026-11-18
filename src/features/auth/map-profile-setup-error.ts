import { isApiError, isSessionExpiredError } from "@/lib/api/errors";

import { mapAuthError, type AuthFormError } from "./map-auth-error";
import type { WelcomeExitReason } from "./session-navigation";

/** What /welcome does after GET or POST /auth/profile-setup failed. */
export type ProfileSetupErrorOutcome =
  /**
   * Leave the page: "profileExists" (409, e.g. set up in another tab) goes
   * home, "sessionExpired" (refresh rejected) goes to /login.
   */
  | { kind: WelcomeExitReason }
  /** Show a message, on the username field if `error.field` is set. */
  | { kind: "message"; error: AuthFormError };

// The API's 409 when the users row exists already (rocky-api PROFILE_ALREADY_EXISTS).
const PROFILE_EXISTS_PATTERN = /profile already exists/i;

/**
 * Maps an error from GET or POST /auth/profile-setup (FR-AUTH-10) to what the
 * /welcome page does. Reuses the sign-up mapping, so a taken username (409)
 * lands on the username field and other errors read the same as on sign-up.
 */
export function mapProfileSetupError(error: unknown): ProfileSetupErrorOutcome {
  if (isSessionExpiredError(error)) return { kind: "sessionExpired" };
  if (isApiError(error, 409) && error.messages.some((m) => PROFILE_EXISTS_PATTERN.test(m))) {
    return { kind: "profileExists" };
  }
  // A 401 that reaches this point means the refresh itself failed for a
  // temporary reason (429, 5xx, offline). The sign-up mapping would call it
  // "incorrect email or password", which makes no sense here.
  if (isApiError(error, 401)) {
    return { kind: "message", error: { key: "auth.errors.serviceUnavailable" } };
  }
  return { kind: "message", error: mapAuthError(error) };
}
