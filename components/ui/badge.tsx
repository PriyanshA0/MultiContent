import * as React from "react";

import { cn } from "@/lib/utils";

type BadgeProps = React.ComponentProps<"span"> & {
  variant?: "default" | "success" | "destructive" | "muted";
};

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "border-blue-600/30 bg-blue-500/15 text-blue-300",
        variant === "success" && "border-emerald-600/30 bg-emerald-500/15 text-emerald-300",
        variant === "destructive" && "border-rose-600/30 bg-rose-500/15 text-rose-300",
        variant === "muted" && "border-zinc-700 bg-zinc-800 text-zinc-300",
        className
      )}
      {...props}
    />
  );
}

export { Badge };
