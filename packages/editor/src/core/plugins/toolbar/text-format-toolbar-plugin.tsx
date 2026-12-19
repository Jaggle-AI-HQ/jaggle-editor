"use client";

import { useRef } from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { $patchStyleText } from "@lexical/selection";
import {
  $getSelection,
  $isRangeSelection,
  $setSelection,
  type ElementFormatType,
  FORMAT_ELEMENT_COMMAND,
  FORMAT_TEXT_COMMAND,
  INDENT_CONTENT_COMMAND,
  type LexicalCommand,
  OUTDENT_CONTENT_COMMAND,
  type RangeSelection,
  type TextFormatType,
} from "lexical";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  CaseLower,
  CaseSensitive,
  CaseUpper,
  Code,
  IndentDecrease,
  IndentIncrease,
  Italic,
  type LucideIcon,
  MoreHorizontal,
  RemoveFormatting,
  Slash,
  Strikethrough,
  Subscript,
  Superscript,
  Underline,
} from "lucide-react";

import { Button } from "../../../ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../../ui/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "../../../ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../ui/tooltip";
import { cn } from "../../../lib/utils";

import { toolbarPressedClass } from "../../components/toolbar-button";
import { clearFormatting, useFormatStateValue } from "../../extensions/format-state";
import { formatShortcut } from "../../extensions/shortcuts";
import { type Locale, useTranslation } from "../../lib/locale";
import { useFloatingCollisionBoundary } from "../floating/floating-utils";

/** The bar's own tools come first; the rest live in More formatting. */
const FORMAT_GROUPS: {
  format: TextFormatType;
  labelKey: keyof Locale;
  icon: LucideIcon;
}[][] = [
  [
    { format: "bold", labelKey: "bold", icon: Bold },
    { format: "italic", labelKey: "italic", icon: Italic },
    { format: "underline", labelKey: "underline", icon: Underline },
    { format: "strikethrough", labelKey: "strikethrough", icon: Strikethrough },
    { format: "code", labelKey: "inlineCode", icon: Code },
  ],
];

const SCRIPTS: { format: TextFormatType; labelKey: keyof Locale; icon: LucideIcon; shortcut: "SUBSCRIPT" | "SUPERSCRIPT" }[] = [
  { format: "subscript", labelKey: "subscript", icon: Subscript, shortcut: "SUBSCRIPT" },
  { format: "superscript", labelKey: "superscript", icon: Superscript, shortcut: "SUPERSCRIPT" },
];

const CASES: { format: TextFormatType; labelKey: keyof Locale; icon: LucideIcon }[] = [
  { format: "uppercase", labelKey: "uppercase", icon: CaseUpper },
  { format: "lowercase", labelKey: "lowercase", icon: CaseLower },
  { format: "capitalize", labelKey: "titleCase", icon: CaseSensitive },
];

/**
 * The eight identity hues. Text takes the hue; a highlight is a 22% wash of it.
 * Written into the text as colours, so a document looks the same wherever it opens.
 */
const HUES: { color: string; labelKey: keyof Locale }[] = [
  { color: "#7f7f86", labelKey: "hueGray" },
  { color: "#bd615b", labelKey: "hueRed" },
  { color: "#b26d3a", labelKey: "hueOrange" },
  { color: "#9f8237", labelKey: "hueYellow" },
  { color: "#519160", labelKey: "hueGreen" },
  { color: "#349090", labelKey: "hueTeal" },
  { color: "#4c83c0", labelKey: "hueBlue" },
  { color: "#b16389", labelKey: "huePink" },
];
const washOf = (color: string) => `${color}38`;

const ALIGNMENTS: { value: Exclude<ElementFormatType, "">; labelKey: keyof Locale; icon: LucideIcon }[] = [
  { value: "left", labelKey: "alignLeft", icon: AlignLeft },
  { value: "center", labelKey: "alignCenter", icon: AlignCenter },
  { value: "right", labelKey: "alignRight", icon: AlignRight },
  { value: "justify", labelKey: "alignJustify", icon: AlignJustify },
];

/** A small square item in a row of the More menu: a colour, or an alignment. */
const TILE =
  "size-[26px] min-h-[26px] shrink-0 justify-center rounded-[6px] p-0 text-[12px] font-semibold";

function FormatToggleGroup({
  items,
}: {
  items: (typeof FORMAT_GROUPS)[number];
}) {
  const [editor] = useLexicalComposerContext();
  const { t } = useTranslation();
  const formats = useFormatStateValue("formats");
  const isEditable = useLexicalEditable();
  return (
    <ToggleGroup
      type="multiple"
      variant="default"
      size="sm"
      spacing={1}
      className="gap-0.5"
      disabled={!isEditable}
      value={formats}
      onValueChange={(value) => {
        const next = new Set(value as TextFormatType[]);
        for (const { format } of items) {
          if (next.has(format) !== formats.includes(format)) {
            editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
          }
        }
      }}
    >
      {items.map(({ format, labelKey, icon: Icon }) => (
        <Tooltip key={format}>
          <TooltipTrigger asChild>
            <ToggleGroupItem
              value={format}
              aria-label={t[labelKey]}
              className={cn(toolbarPressedClass(formats.includes(format)))}
              onMouseDown={(event) => event.preventDefault()}
            >
              <Icon className="size-4" />
            </ToggleGroupItem>
          </TooltipTrigger>
          <TooltipContent>{t[labelKey]}</TooltipContent>
        </Tooltip>
      ))}
    </ToggleGroup>
  );
}

export function MoreTextFormatMenu({
  onOpenChange,
  onDismiss,
}: {
  onOpenChange?: (open: boolean) => void;
  onDismiss?: () => void;
}) {
  const [editor] = useLexicalComposerContext();
  const { t, dir } = useTranslation();
  const formats = useFormatStateValue("formats");
  const textColor = useFormatStateValue("color").toLowerCase();
  const backgroundColor = useFormatStateValue("backgroundColor").toLowerCase();
  const elementFormat = useFormatStateValue("elementFormat");
  const isEditable = useLexicalEditable();
  const collisionBoundary = useFloatingCollisionBoundary(editor);
  const selectedRangeRef = useRef<RangeSelection | null>(null);
  const alignment = elementFormat || (dir === "rtl" ? "right" : "left");

  const rememberSelection = () => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      selectedRangeRef.current =
        $isRangeSelection(selection) && !selection.isCollapsed()
          ? selection.clone()
          : null;
    });
  };

  // The menu takes focus: every action runs on the selection it opened from.
  const onSelection = (action: () => void) => {
    const selectedRange = selectedRangeRef.current;
    if (!selectedRange) return;
    editor.update(() => {
      $setSelection(selectedRange.clone());
      action();
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        selectedRangeRef.current = selection.clone();
      }
    });
  };

  const applyStyle = (property: "color" | "background-color", value: string | null) => {
    onSelection(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection) && !selection.isCollapsed()) {
        $patchStyleText(selection, { [property]: value });
      }
    });
    onDismiss?.();
  };

  const run = <P,>(command: LexicalCommand<P>, payload: P) => {
    onSelection(() => {
      editor.dispatchCommand(command, payload);
    });
    requestAnimationFrame(() => editor.focus());
  };

  return (
    <DropdownMenu
      modal={false}
      onOpenChange={(open) => {
        onOpenChange?.(open);
        if (open) rememberSelection();
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={!isEditable}
              aria-label={t.moreFormatting}
              className="size-7 text-(--ed-ink-2) hover:text-(--ed-ink) data-[state=open]:bg-(--ed-fill-strong) data-[state=open]:text-(--ed-ink)"
              onMouseDown={(event) => {
                rememberSelection();
                event.preventDefault();
              }}
            >
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>{t.moreFormatting}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        data-floating-format-menu=""
        align="start"
        sideOffset={6}
        collisionPadding={8}
        collisionBoundary={collisionBoundary ?? undefined}
        className="max-h-[min(32rem,var(--radix-dropdown-menu-content-available-height))] w-[18.75rem] overflow-y-auto overscroll-contain"
        onCloseAutoFocus={(event) => event.preventDefault()}
        onFocusOutside={(event) => {
          const root = editor.getRootElement();
          if (root && event.target instanceof Node && root.contains(event.target)) {
            event.preventDefault();
          }
        }}
      >
        <DropdownMenuLabel>{t.textColor}</DropdownMenuLabel>
        <div role="group" aria-label={t.textColor} className="flex gap-1 px-2 pb-1">
          <DropdownMenuItem
            aria-label={t.colorDefault}
            title={t.colorDefault}
            className={cn(TILE, "border border-(--ed-line-strong) text-(--ed-ink)", !textColor && "ring-2 ring-(--ed-ink)")}
            onSelect={() => applyStyle("color", null)}
          >
            A
          </DropdownMenuItem>
          {HUES.map(({ color, labelKey }) => (
            <DropdownMenuItem
              key={color}
              aria-label={t[labelKey]}
              title={t[labelKey]}
              className={cn(TILE, "border border-(--ed-line-strong)", textColor === color && "ring-2 ring-(--ed-ink)")}
              style={{ color }}
              onSelect={() => applyStyle("color", color)}
            >
              A
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuLabel>{t.highlightColor}</DropdownMenuLabel>
        <div role="group" aria-label={t.highlightColor} className="flex gap-1 px-2 pb-1">
          <DropdownMenuItem
            aria-label={t.colorNone}
            title={t.colorNone}
            className={cn(TILE, "border border-(--ed-line-strong)", !backgroundColor && "ring-2 ring-(--ed-ink)")}
            onSelect={() => applyStyle("background-color", null)}
          >
            <Slash className="size-3.5 text-(--ed-ink-2)" />
          </DropdownMenuItem>
          {HUES.map(({ color, labelKey }) => (
            <DropdownMenuItem
              key={color}
              aria-label={t[labelKey]}
              title={t[labelKey]}
              className={cn(TILE, "border border-(--ed-line-strong)", backgroundColor === washOf(color) && "ring-2 ring-(--ed-ink)")}
              style={{ backgroundColor: washOf(color) }}
              onSelect={() => applyStyle("background-color", washOf(color))}
            />
          ))}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>{t.textAlignment}</DropdownMenuLabel>
        <div role="group" aria-label={t.textAlignment} className="flex items-center gap-1 px-2 pb-1">
          {ALIGNMENTS.map(({ value, labelKey, icon: Icon }) => (
            <DropdownMenuItem
              key={value}
              aria-label={t[labelKey]}
              title={t[labelKey]}
              className={cn(TILE, alignment === value && "bg-(--ed-fill-strong) text-(--ed-ink)")}
              onSelect={() => run(FORMAT_ELEMENT_COMMAND, value)}
            >
              <Icon className="size-4" />
            </DropdownMenuItem>
          ))}
          <span aria-hidden className="mx-1 h-4 w-px bg-(--ed-line)" />
          <DropdownMenuItem
            aria-label={t.indent}
            title={t.indent}
            className={TILE}
            onSelect={() => run(INDENT_CONTENT_COMMAND, undefined)}
          >
            <IndentIncrease className="size-4" />
          </DropdownMenuItem>
          <DropdownMenuItem
            aria-label={t.outdent}
            title={t.outdent}
            className={TILE}
            onSelect={() => run(OUTDENT_CONTENT_COMMAND, undefined)}
          >
            <IndentDecrease className="size-4" />
          </DropdownMenuItem>
        </div>
        <DropdownMenuSeparator />
        {SCRIPTS.map(({ format, labelKey, shortcut }) => (
          <DropdownMenuCheckboxItem
            key={format}
            checked={formats.includes(format)}
            onCheckedChange={() => {
              onSelection(() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format));
              onDismiss?.();
            }}
          >
            {t[labelKey]}
            <DropdownMenuShortcut>{formatShortcut(shortcut).join("")}</DropdownMenuShortcut>
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="pl-8">{t.changeCase}</DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            {CASES.map(({ format, labelKey, icon: Icon }) => (
              <DropdownMenuCheckboxItem
                key={format}
                checked={formats.includes(format)}
                onCheckedChange={() => {
                  onSelection(() => editor.dispatchCommand(FORMAT_TEXT_COMMAND, format));
                  onDismiss?.();
                }}
              >
                <Icon className="size-4" />
                {t[labelKey]}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            if (selectedRangeRef.current) {
              clearFormatting(editor, selectedRangeRef.current);
            }
            onDismiss?.();
          }}
        >
          <RemoveFormatting className="size-4" />
          {t.clearFormatting}
          <DropdownMenuShortcut>{formatShortcut("CLEAR_FORMATTING").join("")}</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TextFormatToolbarPlugin({
  formats = "all",
}: {
  formats?: "basic" | "all";
}) {
  const groups =
    formats === "basic" ? FORMAT_GROUPS.slice(0, 1) : FORMAT_GROUPS;
  return (
    <>
      {groups.map((items, groupIndex) => (
        <FormatToggleGroup key={groupIndex} items={items} />
      ))}
    </>
  );
}
