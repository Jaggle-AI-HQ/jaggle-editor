"use client";

import * as React from "react";

import * as TogglePrimitive from "@radix-ui/react-toggle";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../lib/utils";

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[6px] text-[13px] font-medium text-(--ed-ink-2) hover:bg-(--ed-fill) hover:text-(--ed-ink) disabled:pointer-events-none disabled:opacity-45 data-[state=on]:bg-(--ed-fill-strong) data-[state=on]:text-(--ed-ink) [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--ed-primary) outline-none aria-invalid:ring-(--ed-danger)/20 dark:aria-invalid:ring-(--ed-danger)/40 aria-invalid:border-(--ed-danger) whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "border border-(--ed-line-strong) bg-transparent shadow-none hover:bg-(--ed-fill)",
      },
      size: {
        default: "h-8 px-1.5 min-w-8",
        sm: "h-7 px-1 min-w-7",
        lg: "h-9 px-2 min-w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
