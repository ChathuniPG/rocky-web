"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslations } from "@/i18n/i18n-provider";
import { api } from "@/lib/api/client";
import { queueToastAfterReload } from "@/lib/toast-after-reload";

import { mapProfileSetupError } from "./map-profile-setup-error";
import { ProfileSetupForm } from "./profile-setup-form";
import { endSessionWithFullReload, leaveWelcome } from "./session-navigation";

/** TanStack Query key for the prefilled /welcome values (GET /auth/profile-setup). */
const profileSetupQueryKey = ["auth", "profile-setup"] as const;

/**
 * The /welcome step for a first-time Google user (FR-AUTH-10): loads the
 * suggested username and display name, then shows the form. This page lies
 * outside the AuthProvider, so it never calls /auth/me and can't send the user
 * back to itself (design.md 7.1).
 */
export function ProfileSetup() {
  const t = useTranslations();
  const setup = useQuery({
    queryKey: profileSetupQueryKey,
    queryFn: ({ signal }) => api.get("/auth/profile-setup", { signal }),
    // Loaded once: a refetch after the profile is created would answer 409 and
    // redirect home while the success redirect to returnTo is under way.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

  const outcome = setup.error ? mapProfileSetupError(setup.error) : null;
  const redirectKind = outcome && outcome.kind !== "message" ? outcome.kind : null;

  useEffect(() => {
    if (redirectKind) leaveWelcome(redirectKind);
  }, [redirectKind]);

  if (setup.data) {
    return (
      <div className="flex flex-col gap-6">
        <ProfileSetupForm prefill={setup.data} />
        <UseAnotherAccountButton />
      </div>
    );
  }

  if (outcome?.kind === "message") {
    return (
      <EmptyState
        icon={CircleAlertIcon}
        title={t("auth.welcome.loadError")}
        description={t(outcome.error.key)}
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => void setup.refetch()} loading={setup.isFetching}>
              {t("common.retry")}
            </Button>
            <UseAnotherAccountButton />
          </div>
        }
      />
    );
  }

  // Loading, or already redirecting.
  return <ProfileSetupSkeleton />;
}

/**
 * Logs out from /welcome: the proxy sends a visitor with a session cookie from
 * /login to the app, and the app back here, so this is the only way to switch
 * to another account before the profile exists.
 */
function UseAnotherAccountButton() {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const logout = useMutation({
    mutationFn: () => api.post("/auth/logout"),
    onSuccess: () => {
      queueToastAfterReload(t("auth.logout.success"));
      endSessionWithFullReload(queryClient, "/login");
    },
    onError: () => {
      toast.error(t("auth.logout.error"));
    },
  });

  return (
    <Button
      variant="ghost"
      onClick={() => logout.mutate()}
      // Stays busy after success until the new page replaces this one.
      loading={logout.isPending || logout.isSuccess}
      className="self-center"
    >
      {t("auth.welcome.useAnotherAccount")}
    </Button>
  );
}

function ProfileSetupSkeleton() {
  const t = useTranslations();
  return (
    <div role="status" aria-label={t("common.loading")} className="flex flex-col gap-4">
      <Skeleton className="h-4 w-2/3" />
      {[0, 1].map((field) => (
        <div key={field} className="flex flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <Skeleton className="mt-2 h-11 w-full" />
    </div>
  );
}
