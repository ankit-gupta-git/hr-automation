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
    neutral: "bg-slate-100 text-charcoal-700 border-slate-200",
    sage: "bg-blue-50 text-blue-700 border-blue-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    sky: "bg-sky-50 text-sky-700 border-sky-200",
    outline: "bg-transparent text-charcoal-700 border-slate-200",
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

