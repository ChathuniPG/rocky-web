import type { Metadata } from "next";

import { AuthFormCard } from "@/features/auth/auth-form-card";
import { GoogleSignInErrorToast } from "@/features/auth/google-sign-in-error-toast";
import { GoogleSignInOption } from "@/features/auth/google-sign-in-option";
import { LoginForm } from "@/features/auth/login-form";
import { getTranslations } from "@/i18n/server";

const t = getTranslations();

export const metadata: Metadata = { title: t("pages.login.title") };

/**
 * Login (FR-AUTH-03) with Google as an alternative (FR-AUTH-09). A server
 * component for the static parts; the form is a client component because it
 * handles input and submission. Failed Google sign-ins land here with
 * ?error=..., shown as a toast.
 */
export default function LoginPage() {
  return (
    <AuthFormCard
      titleKey="pages.login.title"
      descriptionKey="pages.login.description"
      switchPromptKey="pages.login.switchPrompt"
      switchLinkKey="pages.login.switchLink"
      switchHref="/signup"
    >
      <GoogleSignInErrorToast />
      <GoogleSignInOption />
      <LoginForm />
    </AuthFormCard>
  );
}
