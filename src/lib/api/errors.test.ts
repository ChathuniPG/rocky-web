import { describe, expect, it } from "vitest";

import { ApiError, apiErrorFromResponse, isProfileIncompleteError } from "./errors";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiErrorFromResponse", () => {
  it("keeps the code of the API's error body", async () => {
    const error = await apiErrorFromResponse(
      jsonResponse(403, {
        statusCode: 403,
        message: "Profile setup required",
        code: "PROFILE_INCOMPLETE",
      }),
    );
    expect(error.statusCode).toBe(403);
    expect(error.code).toBe("PROFILE_INCOMPLETE");
  });

  it("leaves the code undefined when the body has none", async () => {
    const error = await apiErrorFromResponse(
      jsonResponse(403, { statusCode: 403, message: "The account is disabled." }),
    );
    expect(error.code).toBeUndefined();
  });

  it("ignores a code that is not a string", async () => {
    const error = await apiErrorFromResponse(
      jsonResponse(403, { statusCode: 403, message: "x", code: 42 }),
    );
    expect(error.code).toBeUndefined();
  });

  it("builds an error without a code from a non-JSON body", async () => {
    const error = await apiErrorFromResponse(new Response("<html>", { status: 502 }));
    expect(error.statusCode).toBe(502);
    expect(error.code).toBeUndefined();
  });
});

describe("isProfileIncompleteError", () => {
  it("is true for a 403 with code PROFILE_INCOMPLETE", () => {
    expect(isProfileIncompleteError(new ApiError(403, "x", "PROFILE_INCOMPLETE"))).toBe(true);
  });

  it.each([
    ["a 403 without a code (disabled account)", new ApiError(403, "x")],
    ["another status with that code", new ApiError(401, "x", "PROFILE_INCOMPLETE")],
    ["a 403 with another code", new ApiError(403, "x", "OTHER")],
    ["a plain Error", new Error("PROFILE_INCOMPLETE")],
  ])("is false for %s", (_label, error) => {
    expect(isProfileIncompleteError(error)).toBe(false);
  });
});
