"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { toast } from "sonner";

import { useTranslations } from "@/i18n/i18n-provider";

import {
  GOOGLE_ERROR_PARAM,
  googleSignInErrorToast,
  withoutSearchParam,
} from "./google-sign-in-error";

// A fixed id: React runs effects twice in development (Strict Mode), and sonner
// replaces a toast with the same id instead of showing a second one.
const TOAST_ID = "google-sign-in-error";

/**
 * Shows a toast when the API's Google callback sent the user back to
 * /login?error=google or ?error=google_account_exists (design.md 3.8, 7.1),
 * then removes `error` from the URL so a reload or Back doesn't repeat it.
 * Renders nothing.
 */
export function GoogleSignInErrorToast() {
  // Search params are unknown while prerendering (cacheComponents).
  return (
    <Suspense fallback={null}>
      <ShowGoogleSignInError />
    </Suspense>
  );
}

function ShowGoogleSignInError() {
  const t = useTranslations();
  const errorValue = useSearchParams().get(GOOGLE_ERROR_PARAM);

  useEffect(() => {
    const errorToast = googleSignInErrorToast(errorValue);
    if (!errorToast) return;
    toast.error(t(errorToast.messageKey), { id: TOAST_ID, duration: errorToast.durationMs });
    // The History API updates useSearchParams without a server request, and
    // replacing keeps `next` and adds no Back step.
    const { pathname, search, hash } = window.location;
    window.history.replaceState(
      null,
      "",
      `${pathname}${withoutSearchParam(search, GOOGLE_ERROR_PARAM)}${hash}`,
    );
  }, [errorValue, t]);

  return null;
}
