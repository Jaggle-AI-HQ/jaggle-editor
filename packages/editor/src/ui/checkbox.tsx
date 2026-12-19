"use client";

import * as React from "react";

import { MinusSignIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { cn } from "../lib/utils";

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer border-(--ed-line-strong) dark:bg-(--ed-fill) data-[state=checked]:bg-(--ed-primary) data-[state=checked]:text-(--ed-on-primary) dark:data-[state=checked]:bg-(--ed-primary) data-[state=checked]:border-(--ed-primary) focus-visible:border-(--ed-primary) focus-visible:ring-(--ed-primary)/40 aria-invalid:ring-(--ed-danger)/20 dark:aria-invalid:ring-(--ed-danger)/40 aria-invalid:border-(--ed-danger) size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        {props.checked === "indeterminate" && (
          <HugeiconsIcon icon={MinusSignIcon} aria-hidden="true" className="size-3.5" />
        )}
        {props.checked === true && <HugeiconsIcon icon={Tick02Icon} aria-hidden="true" className="size-3.5" />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
