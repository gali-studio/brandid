import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Titan Pro Input — pill-shaped (rounded-full), inner card bg.
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-12 w-full md:h-11 rounded-full bg-inset border border-line px-[18px] py-2.5 text-sm text-ink ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-ink-faint focus-visible:outline-none focus:border-ink focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input };
