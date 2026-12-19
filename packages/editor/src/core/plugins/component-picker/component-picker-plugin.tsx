import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  LexicalTypeaheadMenuPlugin,
  MenuOption,
  useBasicTypeaheadTriggerMatch,
} from "@lexical/react/LexicalTypeaheadMenuPlugin";
import {
  COMMAND_PRIORITY_CRITICAL,
  KEY_ESCAPE_COMMAND,
  $getSelection,
  $isRangeSelection,
  type LexicalEditor,
  TextNode,
} from "lexical";
import { createPortal } from "react-dom";

import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "../../../ui/command";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "../../../ui/popover";

import { useTranslation, type Locale } from "../../lib/locale";
import { editorMenuPadding } from "../floating/floating-utils";

const GROUPS = [
  "suggested",
  "basic",
  "lists",
  "media",
  "layout",
  "advanced",
  "format",
  "alignment",
  "tools",
] as const;

export type ComponentPickerGroup = (typeof GROUPS)[number];

const GROUP_LABEL_KEYS: Record<ComponentPickerGroup, keyof Locale> = {
  suggested: "slashSuggested",
  basic: "slashBasicBlocks",
  lists: "slashLists",
  media: "slashMedia",
  layout: "slashLayout",
  advanced: "slashAdvancedBlocks",
  format: "textFormatToolbar",
  alignment: "slashAlignment",
  tools: "slashTools",
};

/**
 * What "/" shows before anything is typed: about fifteen everyday blocks in
 * their groups. Typing searches every block.
 */
const FIRST_OPEN_VALUES = new Set([
  "ask-ai",
  "paragraph",
  "h1",
  "h2",
  "h3",
  "bulleted-list",
  "numbered-list",
  "check-list",
  "toggle-list",
  "quote",
  "card",
  "code-block",
  "divider",
  "table",
  "image",
  "file",
]);

/** A line under the name, for the blocks the first open shows. */
const DESCRIPTION_KEYS: Record<string, keyof Locale> = {
  "ask-ai": "slashDescAskAi",
  paragraph: "slashDescText",
  h1: "slashDescH1",
  h2: "slashDescH2",
  h3: "slashDescH3",
  "bulleted-list": "slashDescBullets",
  "numbered-list": "slashDescNumbers",
  "check-list": "slashDescChecklist",
  "toggle-list": "slashDescToggle",
  quote: "slashDescQuote",
  card: "slashDescCallout",
  "code-block": "slashDescCode",
  divider: "slashDescDivider",
  table: "slashDescTable",
  image: "slashDescImage",
  file: "slashDescFile",
};

/** The Markdown that makes the same block as you type. */
const MARKDOWN_HINTS: Record<string, string> = {
  h1: "#",
  h2: "##",
  h3: "###",
  "bulleted-list": "-",
  "numbered-list": "1.",
  "check-list": "[]",
  quote: ">",
  "code-block": "```",
  divider: "---",
};

const ITEM_GROUPS: Record<string, ComponentPickerGroup> = {
  "ask-ai": "suggested",
  paragraph: "basic",
  h1: "basic",
  h2: "basic",
  h3: "basic",
  quote: "basic",
  pullquote: "basic",
  "numbered-list": "lists",
  "bulleted-list": "lists",
  "check-list": "lists",
  image: "media",
  video: "media",
  audio: "media",
  file: "media",
  youtube: "media",
  tweet: "media",
  table: "layout",
  "columns-one": "layout",
  "columns-two": "layout",
  "columns-three": "layout",
  divider: "layout",
  "code-block": "advanced",
  card: "advanced",
  collapsible: "advanced",
  review: "advanced",
  poll: "advanced",
  board: "advanced",
  equation: "advanced",
};

function groupFor(item: ComponentPickerItem): ComponentPickerGroup {
  if (item.group) return item.group;
  if (item.value.startsWith("table-")) return "layout";
  if (item.value.startsWith("datetime")) return "advanced";
  if (item.value.startsWith("toggle-h")) return "advanced";
  return ITEM_GROUPS[item.value] ?? "advanced";
}

export type ComponentPickerItem = {
  value: string;
  label: string;
  icon?: React.ReactNode;
  group?: ComponentPickerGroup;
  keywords?: string[];
  onSelect: (queryString: string) => void;
};

type ComponentPickerContextValue = {
  registerItems: (id: string, items: ComponentPickerItem[]) => () => void;
  queryString: string | null;
};

const ComponentPickerContext =
  createContext<ComponentPickerContextValue | null>(null);

function useComponentPickerContext(): ComponentPickerContextValue {
  const context = useContext(ComponentPickerContext);
  if (context === null) {
    throw new Error(
      "ComponentPicker plugins must be rendered inside <ComponentPicker>",
    );
  }
  return context;
}

export function useComponentPickerQuery(): string | null {
  return useComponentPickerContext().queryString;
}

export function useComponentPickerItems(items: ComponentPickerItem[]) {
  const { registerItems } = useComponentPickerContext();
  const id = useId();

  useEffect(() => registerItems(id, items), [registerItems, id, items]);
}

class ComponentPickerOption extends MenuOption {
  item: ComponentPickerItem;

  constructor(item: ComponentPickerItem) {
    super(item.value);
    this.item = item;
  }
}

function Key({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-grid h-[18px] min-w-[18px] place-items-center rounded-[4px] border border-(--ed-line-strong) px-1 font-sans text-[11px] text-(--ed-ink-2)">
      {children}
    </kbd>
  );
}

function SlashRow({
  item,
  setRef,
  onSelect,
}: {
  item: ComponentPickerItem;
  /** The typeahead menu's own ref callback, so it can scroll the row into view. */
  setRef: (element: HTMLElement | null) => void;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  const descriptionKey = DESCRIPTION_KEYS[item.value];
  const hint = MARKDOWN_HINTS[item.value];
  const isBrain = item.value === "ask-ai";
  return (
    <CommandItem
      ref={setRef}
      value={item.value}
      className="min-h-10 gap-2.5 px-2 py-1.5"
      onSelect={onSelect}
    >
      <span
        aria-hidden
        className={
          isBrain
            ? "grid size-7 shrink-0 place-items-center [&_svg]:size-4 [&_svg]:text-(--ed-primary)"
            : "grid size-7 shrink-0 place-items-center rounded-[6px] border border-(--ed-line) bg-(--ed-ground) [&_svg]:size-4 [&_svg]:text-(--ed-ink-2)"
        }
      >
        {item.icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] leading-[18px] text-(--ed-ink)">{item.label}</span>
        {descriptionKey ? (
          <span className="block truncate text-[12px] leading-4 text-(--ed-ink-2)">
            {t[descriptionKey]}
          </span>
        ) : null}
      </span>
      {hint ? <span className="shrink-0 font-mono text-[11px] text-(--ed-ink-3)">{hint}</span> : null}
    </CommandItem>
  );
}

export function ComponentPicker({ children }: { children: React.ReactNode }) {
  const [editor] = useLexicalComposerContext();
  const { dir, t } = useTranslation();
  const [queryString, setQueryString] = useState<string | null>(null);
  const [itemsById, setItemsById] = useState(
    () => new Map<string, { order: number; items: ComponentPickerItem[] }>(),
  );
  const registrationOrderRef = useRef(new Map<string, number>());

  const registerItems = useCallback(
    (id: string, items: ComponentPickerItem[]) => {
      const orders = registrationOrderRef.current;
      if (!orders.has(id)) {
        orders.set(id, orders.size);
      }
      const order = orders.get(id) ?? 0;
      setItemsById((prev) => new Map(prev).set(id, { order, items }));
      return () => {
        setItemsById((prev) => {
          const next = new Map(prev);
          next.delete(id);
          return next;
        });
      };
    },
    [],
  );

  const contextValue = useMemo(
    () => ({ registerItems, queryString }),
    [registerItems, queryString],
  );

  const checkForTriggerMatch = useBasicTypeaheadTriggerMatch("/", {
    allowWhitespace: true,
    minLength: 0,
  });

  // The menu opens only for a slash that was just written (typed, pasted, or
  // inserted by the block handle). Putting the caret back after an old
  // "/query", or typing on after the menu was dismissed, does not reopen it.
  const armedRef = useRef(false);

  useEffect(
    () =>
      // Transforms run only for text that changed in this update, so a caret
      // move alone never arms the menu.
      editor.registerNodeTransform(TextNode, (node) => {
        const selection = $getSelection();
        if (
          !$isRangeSelection(selection) ||
          !selection.isCollapsed() ||
          selection.anchor.type !== "text" ||
          selection.anchor.key !== node.getKey() ||
          selection.anchor.offset === 0
        ) {
          return;
        }
        if (node.getTextContent()[selection.anchor.offset - 1] === "/") {
          armedRef.current = true;
        }
      }),
    [editor],
  );

  const triggerFn = useCallback(
    (text: string, triggerEditor: LexicalEditor) => {
      const match = checkForTriggerMatch(text, triggerEditor);
      if (!match) {
        armedRef.current = false;
        return null;
      }
      return armedRef.current ? match : null;
    },
    [checkForTriggerMatch],
  );

  const disarm = useCallback(() => {
    armedRef.current = false;
  }, []);

  const options = useMemo(() => {
    const allItems = Array.from(itemsById.values())
      .sort((a, b) => a.order - b.order)
      .flatMap(({ items }) => items);
    const query = (queryString ?? "").trim().toLowerCase();
    const matches =
      query === ""
        ? allItems.filter((item) => FIRST_OPEN_VALUES.has(item.value))
        : allItems.filter(
            (item) =>
              item.label.toLowerCase().includes(query) ||
              (item.keywords ?? []).some((keyword) =>
                keyword.toLowerCase().includes(query),
              ),
          );
    return GROUPS.flatMap((group) =>
      matches
        .filter((item) => groupFor(item) === group)
        .map((item) => new ComponentPickerOption(item)),
    );
  }, [itemsById, queryString]);

  const onSelectOption = useCallback(
    (
      option: ComponentPickerOption,
      nodeToReplace: TextNode | null,
      closeMenu: () => void,
      matchingString: string,
    ) => {
      editor.update(() => {
        if (nodeToReplace) {
          nodeToReplace.remove();
        }
      });
      closeMenu();
      option.item.onSelect(matchingString);
    },
    [editor],
  );

  return (
    <ComponentPickerContext.Provider value={contextValue}>
      {children}
      <LexicalTypeaheadMenuPlugin<ComponentPickerOption>
        onQueryChange={setQueryString}
        onSelectOption={onSelectOption}
        onClose={disarm}
        triggerFn={triggerFn}
        options={options}
        commandPriority={COMMAND_PRIORITY_CRITICAL}
        menuRenderFn={(
          anchorElementRef,
          { selectedIndex, selectOptionAndCleanUp, setHighlightedIndex },
        ) =>
          anchorElementRef.current ? (
            <Popover open>
              {createPortal(
                <PopoverAnchor asChild>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-0"
                  />
                </PopoverAnchor>,
                anchorElementRef.current,
              )}
              <PopoverContent
                dir={dir}
                side="bottom"
                align="start"
                sideOffset={6}
                collisionPadding={editorMenuPadding(editor.getRootElement())}
                sticky="partial"
                onOpenAutoFocus={(event) => event.preventDefault()}
                onCloseAutoFocus={(event) => event.preventDefault()}
                className="flex max-h-[min(30rem,var(--radix-popover-content-available-height))] w-[min(21.25rem,calc(100vw-1rem))] max-w-(--radix-popover-content-available-width) min-h-0 flex-col overflow-hidden p-0"
              >
                <Command
                  value={
                    selectedIndex === null
                      ? ""
                      : (options[selectedIndex]?.item.value ?? "")
                  }
                  onValueChange={(nextValue) => {
                    const index = options.findIndex(
                      (option) => option.item.value === nextValue,
                    );
                    if (index >= 0) {
                      setHighlightedIndex(index);
                    }
                  }}
                  shouldFilter={false}
                  className="min-h-0 flex-1"
                >
                  <CommandList className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-0.5">
                    {options.length === 0 ? (
                      <p className="px-4 py-6 text-center text-[13px] text-(--ed-ink-2)">
                        {t.noMatches}
                      </p>
                    ) : null}
                    {GROUPS.map((group) => {
                      const groupOptions = options.filter(
                        (option) => groupFor(option.item) === group,
                      );
                      return groupOptions.length > 0 ? (
                        <CommandGroup
                          key={group}
                          // Ask Brain leads the menu on its own, without a heading.
                          heading={group === "suggested" ? undefined : t[GROUP_LABEL_KEYS[group]]}
                        >
                          {groupOptions.map((option) => (
                            <SlashRow
                              key={option.key}
                              item={option.item}
                              setRef={option.setRefElement}
                              onSelect={() => selectOptionAndCleanUp(option)}
                            />
                          ))}
                        </CommandGroup>
                      ) : null;
                    })}
                  </CommandList>
                </Command>
                <div className="flex shrink-0 items-center gap-3 border-t border-(--ed-line) px-3 py-2 text-[12px] leading-4 text-(--ed-ink-2)">
                  <span className="flex items-center gap-1">
                    <Key>↑</Key>
                    <Key>↓</Key>
                    {t.slashMove}
                  </span>
                  <span className="flex items-center gap-1">
                    <Key>↵</Key>
                    {t.slashInsert}
                  </span>
                  <button
                    type="button"
                    className="ms-auto flex items-center gap-1 rounded-[4px] outline-none hover:text-(--ed-ink) focus-visible:outline-2 focus-visible:outline-(--ed-primary)"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      editor.dispatchCommand(
                        KEY_ESCAPE_COMMAND,
                        new KeyboardEvent("keydown", {
                          key: "Escape",
                          bubbles: true,
                          cancelable: true,
                        }),
                      );
                    }}
                  >
                    {t.slashCloseMenu}
                    <Key>Esc</Key>
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          ) : null
        }
      />
    </ComponentPickerContext.Provider>
  );
}
