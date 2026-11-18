import { TextDivider } from "@/components/text-divider";
import { TranslatedText } from "@/i18n/translated-text";

import { GoogleSignInButton } from "./google-sign-in-button";

/**
 * The Google option above the email form on /login and /signup (FR-AUTH-09):
 * the "Continue with Google" button, then an "or" divider. A server component;
 * only the button reads the URL.
 */
export function GoogleSignInOption() {
  return (
    <div className="flex flex-col gap-6">
      <GoogleSignInButton />
      <TextDivider>
        <TranslatedText id="auth.google.or" />
      </TextDivider>
    </div>
  );
}
