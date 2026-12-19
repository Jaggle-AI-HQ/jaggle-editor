import * as React from "react";

import { Loading03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center cursor-pointer justify-center gap-2 whitespace-nowrap rounded-[8px] text-[13px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ed-primary) aria-invalid:ring-(--ed-danger)/20 dark:aria-invalid:ring-(--ed-danger)/40 aria-invalid:border-(--ed-danger)",
  {
    variants: {
      variant: {
        default:
          "bg-(--ed-primary) text-(--ed-on-primary) shadow-none hover:bg-(--ed-primary)/90",
        destructive:
          "bg-(--ed-danger) text-white shadow-none hover:bg-(--ed-danger)/90",
        outline:
          "border border-(--ed-line-strong) bg-(--ed-ground) text-(--ed-ink) shadow-none hover:bg-(--ed-fill)",
        secondary:
          "bg-(--ed-fill-strong) text-(--ed-ink) shadow-none hover:bg-[color-mix(in_oklab,var(--ed-ink)_12%,transparent)]",
        ghost:
          "text-(--ed-ink) hover:bg-(--ed-fill-strong)",
        link: "text-(--ed-ink) underline decoration-(--ed-ink-2) underline-offset-[3px] hover:decoration-(--ed-ink)",
        /** A confirm inside a popover or card: ink, because the page keeps its one violet for its main action. */
        ink: "bg-(--ed-ink) text-(--ed-ground) shadow-none hover:bg-(--ed-ink)/90",
      },
      size: {
        default: "h-8 px-3 has-[>svg]:px-2.5",
        sm: "h-7 gap-1.5 px-2.5 has-[>svg]:px-2",
        lg: "h-9 px-4 has-[>svg]:px-3",
        icon: "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  isLoading = false,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
      disabled={isLoading || props.disabled}
    >
      {isLoading && (
        <HugeiconsIcon icon={Loading03Icon} aria-hidden="true" className="size-5 animate-spin duration-1000" />
      )}
      <Slottable>{isLoading && size === "icon" ? null : children}</Slottable>
    </Comp>
  );
}

export { Button, buttonVariants };
