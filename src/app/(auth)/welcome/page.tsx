import type { Metadata } from "next";

import { AuthFormCard } from "@/features/auth/auth-form-card";
import { ProfileSetup } from "@/features/auth/profile-setup";
import { getTranslations } from "@/i18n/server";

const t = getTranslations();

export const metadata: Metadata = { title: t("pages.welcome.title") };

/**
 * /welcome (FR-AUTH-10, design.md 7.1): a first-time Google user chooses a
 * username and display name. It shares the (auth) layout, so it has no
 * navigation bar. It is not under (app): the AuthProvider there would send a
 * user without a profile straight back here. A server component for the
 * static card; ProfileSetup loads the suggestion in the browser.
 */
export default function WelcomePage() {
  return (
    <AuthFormCard titleKey="pages.welcome.title" descriptionKey="pages.welcome.description">
      <ProfileSetup />
    </AuthFormCard>
  );
}
