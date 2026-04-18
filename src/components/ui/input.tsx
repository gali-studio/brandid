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
          "flex h-10 w-full rounded-full bg-[#F5F4F2] border-[0.5px] border-[rgba(0,0,0,0.06)] px-[18px] py-2.5 text-sm text-[#1A1A18] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-[#9E9A97] focus-visible:outline-none focus:border-[rgba(0,0,0,0.16)] focus:bg-white disabled:cursor-not-allowed disabled:opacity-50 transition-colors",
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
