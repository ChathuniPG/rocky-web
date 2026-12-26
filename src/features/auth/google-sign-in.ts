import type { ApiPaths } from "@/lib/api/types";
import { getSafeRedirectPath } from "@/lib/safe-redirect";

/*
 * "Continue with Google" (FR-AUTH-09, design.md 3.8 and 7.1). The API runs the
 * whole OAuth flow and answers with redirects, so the browser opens this path
 * as a full page load, never through the API client (ADR-015).
 */

// `satisfies` makes a renamed or removed endpoint in docs/openapi.json a type error.
const GOOGLE_SIGN_IN_PATH = "/api/v1/auth/google" satisfies keyof ApiPaths;

/**
 * The URL that starts Google sign-in and brings the user back to `next`
 * afterwards. `next` goes through the same safe-redirect check as after a
 * password login (the API checks it again), so an unsafe or missing value
 * becomes "/".
 */
export function buildGoogleSignInUrl(next: string | null | undefined): string {
  const returnTo = getSafeRedirectPath(next);
  return `${GOOGLE_SIGN_IN_PATH}?${new URLSearchParams({ returnTo }).toString()}`;
}
