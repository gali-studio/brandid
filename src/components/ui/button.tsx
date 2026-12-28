import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * Boutons BrandID : pilule, à plat. Une seule action pleine (default) par écran.
 * - default  → orange, texte blanc en 16 px gras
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
          "bg-brand !text-base !font-bold text-on-brand hover:bg-brand-hover",
        black:
          "bg-ink text-white hover:opacity-85",
        ghost:
          "bg-white text-ink border border-line-strong hover:border-line-strong hover:bg-inset",
        outline:
          "bg-white text-ink border border-line-strong hover:border-line-strong hover:bg-inset",
        secondary:
          "bg-inset text-ink hover:bg-line",
        destructive:
          "bg-danger-soft text-danger hover:bg-danger-soft",
        link:
          "text-brand-ink underline-offset-4 hover:underline rounded-none",
        premium:
          "bg-brand !text-base !font-bold text-on-brand hover:bg-brand-hover",
      },
      size: {
        default: "h-11 px-6 md:h-10",
        sm: "h-9 px-4 py-1.5 text-small",
        lg: "h-12 px-8 text-base",
        xl: "h-14 px-10 text-base",
        icon: "h-11 w-11 md:h-10 md:w-10",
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
