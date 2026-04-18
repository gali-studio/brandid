import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Titan Pro buttons — pill-shaped (rounded-full), no shadows, subtle hover.
 * - default  → orange #FF6600 fill (primary CTA)
 * - black    → dark fill (#1A1A18) inverted CTA
 * - ghost    → transparent + 0.5px subtle border
 * - outline  → alias of ghost (compat shadcn)
 * - secondary→ neutral muted bg
 * - destructive → red soft
 * - link     → underline only
 * - premium  → alias of default (compat)
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-sm font-semibold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#FF5A1F] to-[#FFA94D] text-white shadow-[0_8px_24px_-8px_rgba(255,90,31,0.55)] hover:from-[#F04B14] hover:to-[#FF9933] hover:shadow-[0_10px_28px_-8px_rgba(255,90,31,0.7)]",
        black:
          "bg-[#1A1A18] text-white hover:opacity-85",
        ghost:
          "bg-transparent text-[#1A1A18] border-[0.5px] border-[rgba(0,0,0,0.10)] hover:border-[rgba(0,0,0,0.16)] hover:bg-[rgba(0,0,0,0.02)]",
        outline:
          "bg-transparent text-[#1A1A18] border-[0.5px] border-[rgba(0,0,0,0.10)] hover:border-[rgba(0,0,0,0.16)] hover:bg-[rgba(0,0,0,0.02)]",
        secondary:
          "bg-[#F5F4F2] text-[#1A1A18] hover:bg-[rgba(0,0,0,0.06)]",
        destructive:
          "bg-[rgba(239,68,68,0.1)] text-[#dc2626] hover:bg-[rgba(239,68,68,0.18)]",
        link:
          "text-[#FF6600] underline-offset-4 hover:underline rounded-none",
        premium:
          "bg-gradient-to-r from-[#FF5A1F] to-[#FFA94D] text-white shadow-[0_8px_24px_-8px_rgba(255,90,31,0.55)] hover:from-[#F04B14] hover:to-[#FF9933]",
      },
      size: {
        default: "h-10 px-6 py-2.5",
        sm: "h-8 px-4 py-1.5 text-xs",
        lg: "h-12 px-8 text-base",
        xl: "h-14 px-10 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
