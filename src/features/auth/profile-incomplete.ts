import { getSafeRedirectPath } from "@/lib/safe-redirect";

/** The page where a Google user without a profile chooses a username (FR-AUTH-10). */
export const WELCOME_PATH = "/welcome";

/**
 * The /welcome URL for a user who hit 403 PROFILE_INCOMPLETE on `currentPath`
 * (path plus query), so they return there once the profile exists
 * (design.md 7.1). The path goes through the safe-redirect check first, which
 * also turns /welcome itself into "/", so the return path can never point back
 * to /welcome and loop.
 */
export function welcomeUrlFor(currentPath: string): string {
  const returnTo = getSafeRedirectPath(currentPath);
  return `${WELCOME_PATH}?${new URLSearchParams({ returnTo }).toString()}`;
}
