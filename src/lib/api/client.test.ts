import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { api, setProfileIncompleteHandler, setSessionExpiredHandler } from "./client";
import { isProfileIncompleteError } from "./errors";

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const profileIncomplete = () =>
  jsonResponse(403, {
    statusCode: 403,
    message: "Profile setup required",
    code: "PROFILE_INCOMPLETE",
  });

/** Answers every request with `respond` and records the requested URLs. */
function stubFetch(respond: (url: string) => Response): string[] {
  const calls: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn((input: string) => {
      calls.push(input);
      return Promise.resolve(respond(input));
    }),
  );
  return calls;
}

describe("api client and 403 PROFILE_INCOMPLETE", () => {
  const onProfileIncomplete = vi.fn();
  const onSessionExpired = vi.fn();
  const unregister: Array<() => void> = [];

  beforeEach(() => {
    unregister.push(setProfileIncompleteHandler(onProfileIncomplete));
    unregister.push(setSessionExpiredHandler(onSessionExpired));
  });

  afterEach(() => {
    unregister.splice(0).forEach((fn) => fn());
    onProfileIncomplete.mockReset();
    onSessionExpired.mockReset();
    vi.unstubAllGlobals();
  });

  it("notifies the handler once and never tries to refresh", async () => {
    const calls = stubFetch(profileIncomplete);

    const error: unknown = await api.get("/auth/me").catch((caught: unknown) => caught);

    expect(isProfileIncompleteError(error)).toBe(true);
    expect(onProfileIncomplete).toHaveBeenCalledOnce();
    expect(onSessionExpired).not.toHaveBeenCalled();
    expect(calls).toEqual(["/api/v1/auth/me"]);
  });

  it("does not notify the handler for a 403 without the code", async () => {
    stubFetch(() => jsonResponse(403, { statusCode: 403, message: "The account is disabled." }));

    await expect(api.get("/auth/me")).rejects.toMatchObject({ statusCode: 403 });
    expect(onProfileIncomplete).not.toHaveBeenCalled();
  });

  it("notifies the handler when the request after a refresh is PROFILE_INCOMPLETE", async () => {
    let meCalls = 0;
    const calls = stubFetch((url) => {
      if (url.endsWith("/auth/refresh")) return new Response(null, { status: 200 });
      meCalls += 1;
      // Expired ID token first; after the refresh the API knows there is no profile.
      return meCalls === 1
        ? jsonResponse(401, { statusCode: 401, message: "Authentication required" })
        : profileIncomplete();
    });

    await expect(api.get("/auth/me")).rejects.toMatchObject({ code: "PROFILE_INCOMPLETE" });
    expect(onProfileIncomplete).toHaveBeenCalledOnce();
    expect(calls).toEqual(["/api/v1/auth/me", "/api/v1/auth/refresh", "/api/v1/auth/me"]);
  });

  it("stops calling a handler once it is unregistered", async () => {
    stubFetch(profileIncomplete);
    unregister.splice(0).forEach((fn) => fn());

    await expect(api.get("/auth/me")).rejects.toMatchObject({ statusCode: 403 });
    expect(onProfileIncomplete).not.toHaveBeenCalled();
  });
});
