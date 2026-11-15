import React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  children,
  variant = "neutral",
  size = "md",
  className,
  ...props
}) {
  const variants = {
    neutral: "bg-surface-active text-charcoal-700 border-surface-border",
    sage: "bg-sage-50 text-sage-800 border-sage-200",
    amber: "bg-amber-subtle text-amber-DEFAULT border-amber-border",
    rose: "bg-rose-subtle text-rose-DEFAULT border-rose-border",
    sky: "bg-sky-subtle text-sky-DEFAULT border-sky-border",
    outline: "bg-transparent text-charcoal-600 border-surface-border",
  };

  const sizes = {
    sm: "text-[11px] px-1.5 py-0.5",
    md: "text-xs px-2 py-0.5",
    lg: "text-xs px-2.5 py-1 font-medium",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium rounded border tracking-tight select-none",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

