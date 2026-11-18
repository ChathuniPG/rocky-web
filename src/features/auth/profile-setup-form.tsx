"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";

import { FormErrorAlert } from "@/components/form-error-alert";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslations } from "@/i18n/i18n-provider";
import type { TranslationKey } from "@/i18n/translate";
import { api } from "@/lib/api/client";
import type { ProfileSetup } from "@/lib/api/types";

import {
  profileSetupSchema,
  type ProfileSetupFormInput,
  type ProfileSetupFormValues,
} from "./auth-schemas";
import type { AuthFormError } from "./map-auth-error";
import { mapProfileSetupError } from "./map-profile-setup-error";
import { completeProfileSetup, leaveWelcome } from "./session-navigation";

/**
 * The /welcome form (FR-AUTH-10): username and display name, prefilled with
 * the API's suggestion and checked with the sign-up rules. A taken username
 * (409) is shown on that field; success loads `returnTo` (or the home page) as
 * a new page, like a login (ADR-014).
 */
export function ProfileSetupForm({ prefill }: { prefill: ProfileSetup }) {
  const t = useTranslations();
  const [formError, setFormError] = useState<AuthFormError | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfileSetupFormInput, unknown, ProfileSetupFormValues>({
    resolver: zodResolver(profileSetupSchema),
    // Validate a field once the user leaves it, then live while they fix it.
    mode: "onTouched",
    defaultValues: { username: prefill.suggestedUsername, displayName: prefill.displayName },
  });

  const setupProfile = useMutation({
    mutationFn: (values: ProfileSetupFormValues) =>
      api.post("/auth/profile-setup", { body: values }),
  });

  // Stays busy after success until the navigation replaces this page.
  const isBusy = isSubmitting || setupProfile.isPending || setupProfile.isSuccess;

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const user = await setupProfile.mutateAsync(values);
      // Loads the destination as a new page, which shows this toast.
      completeProfileSetup(t("auth.signup.success", { name: user.displayName }));
    } catch (error) {
      const outcome = mapProfileSetupError(error);
      if (outcome.kind !== "message") {
        leaveWelcome(outcome.kind);
      } else if (outcome.error.field === "username") {
        setError("username", { type: "server", message: outcome.error.key }, { shouldFocus: true });
      } else {
        setFormError(outcome.error);
      }
    }
  });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (isBusy) {
      event.preventDefault();
      return;
    }
    void submit(event);
  }

  // Messages are translation keys set by the schema or the error mapping.
  const translate = (key: string | undefined) => (key ? t(key as TranslationKey) : undefined);

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <p className="text-sm break-words text-muted-foreground">
        {t("auth.welcome.signedInAs", { email: prefill.email })}
      </p>

      {formError ? <FormErrorAlert message={t(formError.key)} details={formError.details} /> : null}

      <FormField
        id="welcome-username"
        label={t("auth.fields.username")}
        hint={t("auth.hints.username")}
        error={translate(errors.username?.message)}
      >
        {(control) => (
          <Input
            {...control}
            className="h-10"
            {...register("username")}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
      </FormField>

      <FormField
        id="welcome-display-name"
        label={t("auth.fields.displayName")}
        error={translate(errors.displayName?.message)}
      >
        {(control) => (
          <Input {...control} className="h-10" {...register("displayName")} autoComplete="name" />
        )}
      </FormField>

      <Button type="submit" size="lg" loading={isBusy} className="mt-2 w-full">
        {t("auth.welcome.submit")}
      </Button>
    </form>
  );
}
