import * as React from "react";

import { Loading03Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useDebounce } from "../lib/use-debounce";

import { cn } from "../lib/utils";

interface InputProps extends React.ComponentProps<"input"> {
  variant?: "default" | "minimal";
  usage?: "default" | "search";
  /** Callback fired with debounced value (only when usage="search") */
  onSearchChange?: (value: string) => void;
  /** Debounce delay in ms (default: 300) */
  debounceMs?: number;
  /** Shows a loading spinner instead of the search icon */
  isLoading?: boolean;
}

function Input({
  className,
  type,
  variant = "default",
  usage = "default",
  onSearchChange,
  debounceMs = 300,
  isLoading = false,
  ...props
}: InputProps) {
  const [internalValue, setInternalValue] = React.useState(
    (props.defaultValue as string) ?? "",
  );
  const isControlled = props.value !== undefined;
  const inputValue = isControlled ? (props.value as string) : internalValue;

  const debouncedValue = useDebounce(inputValue, debounceMs);

  React.useEffect(() => {
    if (usage === "search" && onSearchChange) {
      onSearchChange(debouncedValue);
    }
  }, [debouncedValue, onSearchChange, usage]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    props.onChange?.(e);
  };

  const inputElement = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base styles
        "flex h-8 w-full min-w-0 rounded-[8px] px-2.5 py-1 text-[13px] text-(--ed-ink) outline-none transition-[border-color,box-shadow,background-color]",
        // Variant-specific styles
        variant === "default" && [
          "border border-(--ed-line-strong) bg-(--ed-ground) shadow-none",
          "hover:border-(--ed-primary)/50",
          "focus-visible:border-(--ed-primary) focus-visible:ring-2 focus-visible:ring-(--ed-primary)/15",
          "aria-invalid:border-(--ed-danger) aria-invalid:ring-(--ed-danger)/20 dark:aria-invalid:ring-(--ed-danger)/40",
        ],
        variant === "minimal" && [
          "border bg-(--ed-fill) shadow-none",
          "border-transparent",
          "hover:bg-(--ed-fill-strong)",
          "focus-visible:border-(--ed-primary) focus-visible:bg-(--ed-ground) focus-visible:ring-2 focus-visible:ring-(--ed-primary)/15",
          "aria-invalid:border-(--ed-danger)/30 aria-invalid:bg-(--ed-danger)/5 aria-invalid:ring-(--ed-danger)/10 dark:aria-invalid:bg-(--ed-danger)/10 dark:aria-invalid:ring-(--ed-danger)/20",
        ],
        // Common styles
        "placeholder:text-(--ed-ink-3)",
        "selection:bg-(--ed-primary-tint-strong)",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45",
        "file:text-(--ed-ink) file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-base file:font-medium",
        // Search usage padding - more space when loading
        usage === "search" && (isLoading ? "pl-10" : "pl-9"),
        className,
      )}
      {...props}
      onChange={handleChange}
    />
  );

  if (usage === "search") {
    return (
      <div className="relative">
        <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center justify-center h-4 w-4">
          {isLoading ? (
            <HugeiconsIcon icon={Loading03Icon} aria-hidden="true" className="h-4 w-4 text-(--ed-ink-2) animate-spin" />
          ) : (
            <HugeiconsIcon icon={Search01Icon} aria-hidden="true" className="h-4 w-4 text-(--ed-ink-2) pointer-events-none" />
          )}
        </div>
        {inputElement}
      </div>
    );
  }

  return inputElement;
}

export { Input };
