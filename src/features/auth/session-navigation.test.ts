import { describe, expect, it } from "vitest";

import {
  completeProfileSetup,
  completeSignIn,
  endSessionWithFullReload,
  leaveWelcome,
  type DocumentLocation,
} from "./session-navigation";

/** A fake window.location that records full page loads in `log`. */
function fakeLocation(log: string[], search = ""): DocumentLocation {
  return { search, assign: (url: string | URL) => void log.push(`assign ${String(url)}`) };
}

describe("endSessionWithFullReload", () => {
  it("clears the cache before loading the destination as a new document", () => {
    const log: string[] = [];
    endSessionWithFullReload({ clear: () => void log.push("clear") }, "/login", fakeLocation(log));
    expect(log).toEqual(["clear", "assign /login"]);
  });

  it("keeps the return path for an expired session", () => {
    const log: string[] = [];
    endSessionWithFullReload(
      { clear: () => undefined },
      "/login?next=%2Fposts%2F1",
      fakeLocation(log),
    );
    expect(log).toEqual(["assign /login?next=%2Fposts%2F1"]);
  });
});

// Regression for #29: signing in must load a new document, never a client-side navigation.
describe("completeSignIn", () => {
  it("loads the validated next path as a new document", () => {
    const log: string[] = [];
    completeSignIn("Welcome", fakeLocation(log, "?next=%2Fposts%2Fabc%3Ftab%3Dcomments"));
    expect(log).toEqual(["assign /posts/abc?tab=comments"]);
  });

  it("goes home when next is missing", () => {
    const log: string[] = [];
    completeSignIn("Welcome", fakeLocation(log));
    expect(log).toEqual(["assign /"]);
  });

  it.each(["//evil.com", "https://evil.com", "/\\evil.com", "/login"])(
    "goes home instead of the unsafe next %s",
    (next) => {
      const log: string[] = [];
      completeSignIn("Welcome", fakeLocation(log, `?next=${encodeURIComponent(next)}`));
      expect(log).toEqual(["assign /"]);
    },
  );
});

describe("completeProfileSetup", () => {
  it("loads the validated returnTo path as a new document", () => {
    const log: string[] = [];
    completeProfileSetup("Welcome", fakeLocation(log, "?returnTo=%2Fsettings%3Ftab%3Dx"));
    expect(log).toEqual(["assign /settings?tab=x"]);
  });

  it("goes home when returnTo is missing", () => {
    const log: string[] = [];
    completeProfileSetup("Welcome", fakeLocation(log));
    expect(log).toEqual(["assign /"]);
  });

  it("ignores next, which only login and sign-up use", () => {
    const log: string[] = [];
    completeProfileSetup("Welcome", fakeLocation(log, "?next=%2Fsettings"));
    expect(log).toEqual(["assign /"]);
  });

  it.each(["/welcome", "/welcome?returnTo=%2F", "//evil.com", "/login"])(
    "goes home instead of the unsafe returnTo %s",
    (returnTo) => {
      const log: string[] = [];
      completeProfileSetup(
        "Welcome",
        fakeLocation(log, `?returnTo=${encodeURIComponent(returnTo)}`),
      );
      expect(log).toEqual(["assign /"]);
    },
  );
});

describe("leaveWelcome", () => {
  /** A fake window.location that records replacements in `log`. */
  function fakeReplace(log: string[]): Pick<Location, "replace"> {
    return { replace: (url: string | URL) => void log.push(`replace ${String(url)}`) };
  }

  // replace, not assign: Back must not return to /welcome and bounce forward again.
  it("replaces /welcome with the home page when the profile exists", () => {
    const log: string[] = [];
    leaveWelcome("profileExists", fakeReplace(log));
    expect(log).toEqual(["replace /"]);
  });

  it("replaces /welcome with the login page when the session is over", () => {
    const log: string[] = [];
    leaveWelcome("sessionExpired", fakeReplace(log));
    expect(log).toEqual(["replace /login"]);
  });
});
