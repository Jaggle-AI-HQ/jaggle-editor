"use client";

import type { ReactNode } from "react";

import { Button } from "../../ui/button";
import { Toggle } from "../../ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../ui/tooltip";
import { cn } from "../../lib/utils";

export function toolbarPressedClass(pressed: boolean | undefined) {
  return pressed
    ? "bg-(--ed-fill-strong) text-(--ed-ink) hover:bg-(--ed-fill-strong) hover:text-(--ed-ink)"
    : undefined;
}

export function ToolbarToggle({
  label,
  pressed,
  onPressed,
  className,
  children,
}: {
  label: string;
  pressed?: boolean;
  onPressed: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Toggle
          size="sm"
          pressed={pressed}
          aria-label={label}
          className={cn("size-7", toolbarPressedClass(pressed), className)}
          onMouseDown={(event) => event.preventDefault()}
          onPressedChange={onPressed}
        >
          {children}
        </Toggle>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function ToolbarIconButton({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={label}
          aria-pressed={pressed}
          className={cn("size-7 text-(--ed-ink-2) hover:text-(--ed-ink)", toolbarPressedClass(pressed))}
          onMouseDown={(event) => event.preventDefault()}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** The hairline between groups in a toolbar. */
export function ToolbarSeparator() {
  return (
    <span
      role="separator"
      aria-orientation="vertical"
      className="mx-1 h-5 w-px shrink-0 bg-(--ed-line)"
    />
  );
}
