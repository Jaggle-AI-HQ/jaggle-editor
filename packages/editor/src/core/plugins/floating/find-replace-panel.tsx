import { useRef } from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { useExtensionSignalValue } from "@lexical/react/useExtensionSignalValue";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { CONTROL_OR_META, isExactShortcutMatch } from "lexical";
import {
  CaseSensitive,
  ChevronDown,
  ChevronUp,
  Regex,
  Replace,
  ReplaceAll,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";

import { Button } from "../../../ui/button";
import { ButtonGroup } from "../../../ui/button-group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "../../../ui/input-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../../ui/tooltip";
import { cn } from "../../../lib/utils";

import {
  CLOSE_FIND_REPLACE_COMMAND,
  FIND_NEXT_COMMAND,
  FIND_PREV_COMMAND,
  FindReplaceExtension,
  REPLACE_ALL_COMMAND,
  REPLACE_CURRENT_COMMAND,
  SET_REPLACE_TERM_COMMAND,
  SET_SEARCH_TERM_COMMAND,
  TOGGLE_CASE_SENSITIVE_COMMAND,
  TOGGLE_REGEX_COMMAND,
} from "../../extensions/find-replace";
import { useTranslation } from "../../lib/locale";

function FindReplacePanel() {
  const [editor] = useLexicalComposerContext();
  const { t, dir } = useTranslation();
  const isEditable = useLexicalEditable();
  const searchTerm = useExtensionSignalValue(
    FindReplaceExtension,
    "searchTerm",
  );
  const replaceTerm = useExtensionSignalValue(
    FindReplaceExtension,
    "replaceTerm",
  );
  const caseSensitive = useExtensionSignalValue(
    FindReplaceExtension,
    "caseSensitive",
  );
  const isRegex = useExtensionSignalValue(FindReplaceExtension, "isRegex");
  const matches = useExtensionSignalValue(FindReplaceExtension, "matches");
  const effectiveIndex = useExtensionSignalValue(
    FindReplaceExtension,
    "effectiveIndex",
  );
  const regexError = useExtensionSignalValue(
    FindReplaceExtension,
    "regexError",
  );
  const findInputRef = useRef<HTMLInputElement>(null);

  const goToNext = () => editor.dispatchCommand(FIND_NEXT_COMMAND, undefined);
  const goToPrevious = () =>
    editor.dispatchCommand(FIND_PREV_COMMAND, undefined);
  const close = () => {
    editor.dispatchCommand(CLOSE_FIND_REPLACE_COMMAND, undefined);
    editor.focus();
  };

  const handlePanelKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (
      isExactShortcutMatch(event, "g", CONTROL_OR_META) ||
      isExactShortcutMatch(event, "g", { ...CONTROL_OR_META, shiftKey: true })
    ) {
      event.preventDefault();
      if (event.shiftKey) {
        goToPrevious();
      } else {
        goToNext();
      }
      return;
    }
    if (
      isExactShortcutMatch(event, "f", CONTROL_OR_META) ||
      isExactShortcutMatch(event, "f", { altKey: true, metaKey: true })
    ) {
      event.preventDefault();
      findInputRef.current?.focus();
    }
  };

  const canNavigate = matches.length > 0;
  const canReplace = isEditable && matches.length > 0;
  const statusLabel = regexError
    ? t.invalidRegex
    : searchTerm === ""
      ? null
      : matches.length === 0
        ? t.noResults
        : t.matchCount
            .replace("{current}", String(effectiveIndex + 1))
            .replace("{total}", String(matches.length));

  const rootElement = editor.getRootElement();
  const portalTarget =
    rootElement?.parentElement ?? rootElement?.ownerDocument.body ?? null;
  if (!portalTarget) {
    return null;
  }

  return createPortal(
    <div
      role="dialog"
      aria-label={t.findAndReplace}
      dir={dir}
      onKeyDown={handlePanelKeyDown}
      className="absolute end-2 top-2 z-50 flex w-80 flex-col gap-1.5 rounded-[12px] bg-(--ed-float) p-1.5 text-[13px] text-(--ed-ink) shadow-(--ed-float-shadow)"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="ps-1.5 text-[12px] font-semibold text-(--ed-ink-2)">{t.findAndReplace}</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7"
              aria-label={t.closeFindReplace}
              onClick={close}
            >
              <X />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t.closeFindReplace}</TooltipContent>
        </Tooltip>
      </div>
      <InputGroup>
        <InputGroupInput
          ref={findInputRef}
          autoFocus
          placeholder={t.find}
          aria-label={t.find}
          aria-invalid={regexError || undefined}
          value={searchTerm}
          onChange={(event) => {
            editor.dispatchCommand(SET_SEARCH_TERM_COMMAND, event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (event.shiftKey) {
                goToPrevious();
              } else {
                goToNext();
              }
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                size="icon-xs"
                aria-label={t.matchCase}
                aria-pressed={caseSensitive}
                className={cn(
                  caseSensitive && "bg-(--ed-fill-strong) text-(--ed-ink)",
                )}
                onClick={() => {
                  editor.dispatchCommand(
                    TOGGLE_CASE_SENSITIVE_COMMAND,
                    undefined,
                  );
                }}
              >
                <CaseSensitive />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>{t.matchCase}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                size="icon-xs"
                aria-label={t.useRegex}
                aria-pressed={isRegex}
                className={cn(isRegex && "bg-(--ed-fill-strong) text-(--ed-ink)")}
                onClick={() => {
                  editor.dispatchCommand(TOGGLE_REGEX_COMMAND, undefined);
                }}
              >
                <Regex />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>{t.useRegex}</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput
          placeholder={t.replace}
          aria-label={t.replace}
          disabled={!isEditable}
          value={replaceTerm}
          onChange={(event) => {
            editor.dispatchCommand(
              SET_REPLACE_TERM_COMMAND,
              event.target.value,
            );
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              editor.dispatchCommand(REPLACE_CURRENT_COMMAND, undefined);
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                size="icon-xs"
                aria-label={t.replace}
                disabled={!canReplace}
                onClick={() => {
                  editor.dispatchCommand(REPLACE_CURRENT_COMMAND, undefined);
                }}
              >
                <Replace className="rtl:-scale-x-100" />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>{t.replace}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <InputGroupButton
                size="icon-xs"
                aria-label={t.replaceAll}
                disabled={!canReplace}
                onClick={() => {
                  editor.dispatchCommand(REPLACE_ALL_COMMAND, undefined);
                }}
              >
                <ReplaceAll className="rtl:-scale-x-100" />
              </InputGroupButton>
            </TooltipTrigger>
            <TooltipContent>{t.replaceAll}</TooltipContent>
          </Tooltip>
        </InputGroupAddon>
      </InputGroup>
      <div className="flex items-center justify-between gap-2">
        <span
          aria-live="polite"
          className={cn(
            "ps-1.5 text-[12px] whitespace-nowrap tabular-nums text-(--ed-ink-2)",
            regexError && "text-(--ed-danger)",
          )}
        >
          {statusLabel}
        </span>
        <ButtonGroup>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-(--ed-ink-2) hover:text-(--ed-ink)"
                aria-label={t.previousMatch}
                disabled={!canNavigate}
                onClick={goToPrevious}
              >
                <ChevronUp />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t.previousMatch}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-7 text-(--ed-ink-2) hover:text-(--ed-ink)"
                aria-label={t.nextMatch}
                disabled={!canNavigate}
                onClick={goToNext}
              >
                <ChevronDown />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{t.nextMatch}</TooltipContent>
          </Tooltip>
        </ButtonGroup>
      </div>
    </div>,
    portalTarget,
  );
}

export function FindReplacePanelPlugin() {
  const isOpen = useExtensionSignalValue(FindReplaceExtension, "isOpen");
  if (!isOpen) {
    return null;
  }
  return <FindReplacePanel />;
}
