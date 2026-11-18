import { describe, expect, it } from "vitest";

import { welcomeUrlFor } from "./profile-incomplete";

describe("welcomeUrlFor", () => {
  it("keeps the current path and query as returnTo", () => {
    expect(welcomeUrlFor("/posts/abc?tab=comments")).toBe(
      "/welcome?returnTo=%2Fposts%2Fabc%3Ftab%3Dcomments",
    );
  });

  it("returns to the home page from the home page", () => {
    expect(welcomeUrlFor("/")).toBe("/welcome?returnTo=%2F");
  });

  // No loop: /welcome (or another auth page) never becomes the return path.
  it.each(["/welcome", "/welcome?returnTo=%2Fsettings", "/login", "//evil.com"])(
    "falls back to / instead of %s",
    (path) => {
      expect(welcomeUrlFor(path)).toBe("/welcome?returnTo=%2F");
    },
  );
});
