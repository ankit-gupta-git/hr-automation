"use client";

import React from "react";
import { cn } from "@/lib/utils";

export const Button = React.forwardRef(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled = false,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-colors focus:outline-none focus:ring-1 focus:ring-sage-700 disabled:opacity-50 disabled:pointer-events-none select-none rounded";

    const variants = {
      primary:
        "bg-sage-700 text-white hover:bg-sage-800 active:bg-sage-900 border border-sage-800 shadow-subtle",
      secondary:
        "bg-surface text-charcoal-800 hover:bg-background-subtle border border-surface-border active:bg-surface-active shadow-subtle",
      outline:
        "bg-transparent text-charcoal-700 border border-surface-border hover:bg-background-subtle hover:text-charcoal-900",
      ghost:
        "bg-transparent text-charcoal-600 hover:text-charcoal-900 hover:bg-background-subtle",
      danger:
        "bg-rose-subtle text-rose-DEFAULT border border-rose-border hover:bg-rose-100",
      sageSubtle:
        "bg-sage-50 text-sage-800 border border-sage-200 hover:bg-sage-100",
    };

    const sizes = {
      xs: "text-xs px-2 py-1 h-6 gap-1",
      sm: "text-xs px-2.5 py-1.5 h-8 gap-1.5",
      md: "text-sm px-3.5 py-2 h-9 gap-2",
      lg: "text-sm px-4 py-2.5 h-10 gap-2 font-semibold",
    };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading && (
          <svg
            className="animate-spin -ml-0.5 h-3.5 w-3.5 text-current"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

