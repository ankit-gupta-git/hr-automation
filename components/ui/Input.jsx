"use client";

import React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef(
  ({ className, type = "text", error, label, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-medium text-charcoal-700 mb-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            "w-full h-9 px-3 text-sm bg-surface border border-surface-border text-charcoal-900 placeholder:text-charcoal-400 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 focus:border-sage-700 transition-colors disabled:bg-background-subtle disabled:opacity-60",
            error && "border-rose-DEFAULT focus:ring-rose-DEFAULT focus:border-rose-DEFAULT",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs text-rose-DEFAULT">{error}</p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export const Textarea = React.forwardRef(
  ({ className, error, label, rows = 3, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-medium text-charcoal-700 mb-1">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          rows={rows}
          className={cn(
            "w-full p-3 text-sm bg-surface border border-surface-border text-charcoal-900 placeholder:text-charcoal-400 rounded focus:outline-none focus:ring-1 focus:ring-sage-700 focus:border-sage-700 transition-colors disabled:bg-background-subtle disabled:opacity-60 resize-y",
            error && "border-rose-DEFAULT focus:ring-rose-DEFAULT focus:border-rose-DEFAULT",
            className
          )}
          {...props}
        />
        {error && (
          <p className="mt-1 text-xs text-rose-DEFAULT">{error}</p>
        )}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

