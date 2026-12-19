"use client";

import { useRef } from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { $getSelection, $isRangeSelection, $setSelection, type RangeSelection } from "lexical";
import {
  Check,
  ChevronDown,
  Code,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListChecks,
  ListOrdered,
  type LucideIcon,
  Pilcrow,
  Quote,
} from "lucide-react";

import { Button } from "../../../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../ui/dropdown-menu";
import { type BlockType, useFormatStateValue } from "../../extensions/format-state";
import { type Locale, useTranslation } from "../../lib/locale";
import { applyDocumentBlock, type BlockId } from "../../lib/slash-items";
import { useFloatingCollisionBoundary } from "../floating/floating-utils";

const TARGETS: { id: BlockId & BlockType; labelKey: keyof Locale; icon: LucideIcon }[] = [
  { id: "paragraph", labelKey: "paragraph", icon: Pilcrow },
  { id: "h1", labelKey: "heading1", icon: Heading1 },
  { id: "h2", labelKey: "heading2", icon: Heading2 },
  { id: "h3", labelKey: "heading3", icon: Heading3 },
  { id: "bullet", labelKey: "bulletedListBlock", icon: List },
  { id: "number", labelKey: "numberedListBlock", icon: ListOrdered },
  { id: "check", labelKey: "checkListBlock", icon: ListChecks },
  { id: "quote", labelKey: "quote", icon: Quote },
  { id: "code", labelKey: "codeBlockShort", icon: Code },
];

/**
 * Turn into, the first item on the selection toolbar: shows the block the
 * selection is in and turns every block it touches into another text type.
 */
export function BlockTypeMenu({
  onOpenChange,
}: {
  onOpenChange?: (open: boolean) => void;
}) {
  const [editor] = useLexicalComposerContext();
  const { t } = useTranslation();
  const isEditable = useLexicalEditable();
  const blockType = useFormatStateValue("blockType");
  const collisionBoundary = useFloatingCollisionBoundary(editor);
  const selectedRangeRef = useRef<RangeSelection | null>(null);
  const current = TARGETS.find((target) => target.id === blockType);

  const rememberSelection = () => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      selectedRangeRef.current = $isRangeSelection(selection) ? selection.clone() : null;
    });
  };

  return (
    <DropdownMenu
      modal={false}
      onOpenChange={(open) => {
        onOpenChange?.(open);
        if (open) rememberSelection();
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={!isEditable}
          aria-label={t.blockTurnInto}
          className="w-[7.5rem] justify-between gap-1 px-2 font-normal data-[state=open]:bg-(--ed-fill-strong)"
          onMouseDown={(event) => {
            rememberSelection();
            event.preventDefault();
          }}
        >
          <span className="truncate">{current ? t[current.labelKey] : t.blockTurnInto}</span>
          <ChevronDown className="size-3.5 shrink-0 text-(--ed-ink-2)" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        data-floating-format-menu=""
        align="start"
        sideOffset={6}
        collisionPadding={8}
        collisionBoundary={collisionBoundary ?? undefined}
        className="w-[18.75rem]"
        onCloseAutoFocus={(event) => event.preventDefault()}
        onFocusOutside={(event) => {
          const root = editor.getRootElement();
          if (root && event.target instanceof Node && root.contains(event.target)) {
            event.preventDefault();
          }
        }}
      >
        {TARGETS.map(({ id, labelKey, icon: Icon }) => (
          <DropdownMenuItem
            key={id}
            onSelect={() => {
              const range = selectedRangeRef.current;
              applyDocumentBlock(editor, id, () => {
                if (range) $setSelection(range.clone());
              });
              requestAnimationFrame(() => editor.focus());
            }}
          >
            <Icon className="size-4" />
            <span className="flex-1">{t[labelKey]}</span>
            {id === blockType ? <Check className="size-4 text-(--ed-ink)" /> : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
