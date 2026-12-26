import type { ReactNode } from "react";

import { Separator } from "@/components/ui/separator";

/**
 * A horizontal rule with a short label in the middle, e.g. "or" between the
 * Google button and the email form. The lines are decorative; screen readers
 * only read the label.
 */
export function TextDivider({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted-foreground">
      <Separator className="flex-1" />
      <span>{children}</span>
      <Separator className="flex-1" />
    </div>
  );
}
