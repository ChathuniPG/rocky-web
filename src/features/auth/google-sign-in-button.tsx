"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { GoogleLogo } from "@/components/google-logo";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/i18n/i18n-provider";

import { buildGoogleSignInUrl } from "./google-sign-in";

// Google's button branding (light and dark tokens in globals.css); the focus
// ring stays the app's purple so keyboard focus looks the same everywhere.
const googleButtonClasses =
  "w-full border-google-border bg-google-surface text-google-foreground hover:bg-google-surface-hover hover:text-google-foreground active:bg-google-surface-active";

/**
 * "Continue with Google" (FR-AUTH-09). A plain link, not a fetch or a
 * next/link: the API answers with redirects to Google and back, so this must
 * be a full page navigation (design.md 7.1). It keeps the page's `next`
 * parameter as the API's `returnTo`.
 */
export function GoogleSignInButton() {
  // Search params are unknown while prerendering (cacheComponents), so the
  // static shell links without `next` until the browser fills it in.
  return (
    <Suspense fallback={<GoogleSignInLink href={buildGoogleSignInUrl(null)} />}>
      <GoogleSignInLinkWithNext />
    </Suspense>
  );
}

function GoogleSignInLinkWithNext() {
  const next = useSearchParams().get("next");
  return <GoogleSignInLink href={buildGoogleSignInUrl(next)} />;
}

function GoogleSignInLink({ href }: { href: string }) {
  const t = useTranslations();
  return (
    <Button asChild variant="outline" size="lg" className={googleButtonClasses}>
      <a href={href}>
        <GoogleLogo className="size-5" />
        {t("auth.google.continue")}
      </a>
    </Button>
  );
}
