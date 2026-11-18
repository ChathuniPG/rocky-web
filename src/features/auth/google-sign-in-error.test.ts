import { describe, expect, it } from "vitest";

import { googleSignInErrorToast, withoutSearchParam } from "./google-sign-in-error";

describe("googleSignInErrorToast", () => {
  it("shows the failed or cancelled message for error=google", () => {
    expect(googleSignInErrorToast("google")).toEqual({
      messageKey: "auth.google.errors.failed",
      durationMs: 6_000,
    });
  });

  it("shows the log-in-with-password message longer for error=google_account_exists", () => {
    expect(googleSignInErrorToast("google_account_exists")).toEqual({
      messageKey: "auth.google.errors.accountExists",
      durationMs: 10_000,
    });
  });

  it.each([null, undefined, "", "GOOGLE", "something_else", "toString", "__proto__"])(
    "shows nothing for %j",
    (value) => {
      expect(googleSignInErrorToast(value)).toBeNull();
    },
  );
});

describe("withoutSearchParam", () => {
  it("removes the parameter and keeps the others", () => {
    expect(withoutSearchParam("?error=google&next=%2Fsettings", "error")).toBe("?next=%2Fsettings");
  });

  it("returns an empty string when nothing is left", () => {
    expect(withoutSearchParam("?error=google", "error")).toBe("");
  });

  it("leaves a search without the parameter unchanged", () => {
    expect(withoutSearchParam("?next=%2Fposts%2F1", "error")).toBe("?next=%2Fposts%2F1");
  });

  it("removes every occurrence of the parameter", () => {
    expect(withoutSearchParam("?error=google&error=x", "error")).toBe("");
  });
});
