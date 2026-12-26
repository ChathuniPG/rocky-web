import { describe, expect, it } from "vitest";

import { ApiError, NetworkError, SessionExpiredError } from "@/lib/api/errors";

import { mapProfileSetupError } from "./map-profile-setup-error";

describe("mapProfileSetupError", () => {
  it("sends the user home when the profile exists already", () => {
    expect(mapProfileSetupError(new ApiError(409, "Profile already exists"))).toEqual({
      kind: "profileExists",
    });
  });

  it("puts a taken username on the username field", () => {
    expect(mapProfileSetupError(new ApiError(409, "Username is already taken"))).toEqual({
      kind: "message",
      error: { key: "auth.errors.usernameTaken", field: "username" },
    });
  });

  it("sends the user to login when the session is over", () => {
    expect(mapProfileSetupError(new SessionExpiredError())).toEqual({ kind: "sessionExpired" });
  });

  it("lists the API's validation messages for a 400", () => {
    expect(mapProfileSetupError(new ApiError(400, ["username must be lowercase"]))).toEqual({
      kind: "message",
      error: { key: "auth.errors.validation", details: ["username must be lowercase"] },
    });
  });

  it("does not call a temporary 401 a wrong password", () => {
    expect(mapProfileSetupError(new ApiError(401, "Authentication required"))).toEqual({
      kind: "message",
      error: { key: "auth.errors.serviceUnavailable" },
    });
  });

  it.each([
    [new ApiError(429, "Too many requests"), "auth.errors.tooManyAttempts"],
    [new ApiError(503, "Unavailable"), "auth.errors.serviceUnavailable"],
    [new NetworkError(), "auth.errors.network"],
    [new Error("boom"), "auth.errors.unknown"],
  ])("shows a message for %s", (error, key) => {
    expect(mapProfileSetupError(error)).toEqual({ kind: "message", error: { key } });
  });
});
