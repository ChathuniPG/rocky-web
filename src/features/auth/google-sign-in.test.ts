import { describe, expect, it } from "vitest";

import { buildGoogleSignInUrl } from "./google-sign-in";

describe("buildGoogleSignInUrl", () => {
  it("passes a safe next path as returnTo", () => {
    expect(buildGoogleSignInUrl("/posts/abc?tab=comments")).toBe(
      "/api/v1/auth/google?returnTo=%2Fposts%2Fabc%3Ftab%3Dcomments",
    );
  });

  it.each([null, undefined, ""])("returns to the home page when next is %j", (next) => {
    expect(buildGoogleSignInUrl(next)).toBe("/api/v1/auth/google?returnTo=%2F");
  });

  it.each(["//evil.com", "https://evil.com", "/\\evil.com", "/login", "/signup", "/welcome"])(
    "returns to the home page instead of %s",
    (next) => {
      expect(buildGoogleSignInUrl(next)).toBe("/api/v1/auth/google?returnTo=%2F");
    },
  );
});
