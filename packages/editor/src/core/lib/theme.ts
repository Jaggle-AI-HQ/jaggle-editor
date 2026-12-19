import type { EditorThemeClasses } from "lexical";

/*
 * The Jaggle redesign (Doop canvas "Jaggle Redesign", page Editor): ink on
 * white, hairlines, neutral fills; violet only for focus and selection. Colours
 * are the editor's roles from styles.css (--ed-*), and sizes are written out,
 * so the classes need nothing from the host's Tailwind theme but spacing.
 */
const CHECK_BOX =
  "relative list-none ps-[26px] outline-none before:absolute before:start-0 before:top-[calc(0.5lh-8px)] before:size-4 before:cursor-pointer before:rounded-[4px] before:border-[1.5px] focus-visible:before:outline-2 focus-visible:before:outline-offset-2 focus-visible:before:outline-(--ed-primary)";

export const editorTheme: EditorThemeClasses = {
  root: "relative text-(--ed-ink) outline-none",
  autocomplete: "text-(--ed-ink-3) select-none",
  characterLimit: "inline bg-(--ed-danger)/10 text-(--ed-danger)",
  ltr: "text-left",
  rtl: "text-right",
  paragraph: "relative m-0 mb-2 last:mb-0",
  heading: {
    h1: "relative mt-8 mb-2 scroll-m-20 text-[26px] leading-[32px] font-bold tracking-[-0.02em] text-balance first:mt-0 last:mb-0",
    h2: "relative mt-7 mb-1.5 scroll-m-20 text-[17px] leading-6 font-semibold tracking-[-0.01em] first:mt-0 last:mb-0",
    h3: "relative mt-5 mb-1 scroll-m-20 text-[15px] leading-[22px] font-semibold first:mt-0 last:mb-0",
    h4: "relative mt-4 mb-1 scroll-m-20 text-[15px] leading-[22px] font-semibold text-(--ed-ink-2) first:mt-0 last:mb-0",
    h5: "relative mt-3 mb-1 scroll-m-20 text-[13px] leading-5 font-semibold first:mt-0 last:mb-0",
    h6: "relative mt-3 mb-1 scroll-m-20 text-[13px] leading-5 font-semibold text-(--ed-ink-2) first:mt-0 last:mb-0",
  },
  // A 1px rule in ink-2, not a thick bar; the words stay upright and in ink.
  quote:
    "relative my-3 border-s border-(--ed-ink-2) ps-4 first:mt-0 last:mb-0",
  list: {
    checklist: "!ps-0",
    listitem: "relative my-1 marker:text-(--ed-ink-2)",
    // Document checklists are square, so they never pass for a Jaggle task's round check.
    listitemChecked: `${CHECK_BOX} text-(--ed-ink-2) line-through decoration-(--ed-ink-3) before:border-(--ed-ink) before:bg-(--ed-ink) after:absolute after:start-[5.5px] after:top-[calc(0.5lh-5.5px)] after:h-[9px] after:w-[5px] after:rotate-45 after:cursor-pointer after:border-r-2 after:border-b-2 after:border-(--ed-ground)`,
    listitemUnchecked: `${CHECK_BOX} before:border-(--ed-line-strong) before:bg-(--ed-ground)`,
    nested: {
      listitem: "list-none before:hidden after:hidden",
    },
    ol: "m-0 mb-2 ps-6 last:mb-0",
    olDepth: [
      "list-decimal",
      "list-[upper-alpha]",
      "list-[lower-alpha]",
      "list-[upper-roman]",
      "list-[lower-roman]",
    ],
    ul: "m-0 mb-2 ps-6 last:mb-0",
    ulDepth: ["list-disc", "list-[circle]", "list-[square]"],
  },
  indent: "lexical-indent",
  // Links are ink with a grey underline; violet is kept for actions.
  link: "cursor-pointer text-(--ed-ink) underline decoration-(--ed-ink-2) underline-offset-[3px] hover:decoration-(--ed-ink)",
  hashtag: "rounded-[4px] bg-(--ed-fill-strong) px-0.5",
  mark: "lexical-mark",
  markOverlap: "lexical-mark-overlap",
  specialText:
    "rounded-[4px] bg-[color-mix(in_oklab,var(--ed-hue-yellow)_24%,transparent)] px-1 font-semibold",
  text: {
    bold: "font-semibold",
    italic: "italic",
    underline: "underline underline-offset-[3px]",
    strikethrough: "line-through",
    underlineStrikethrough: "[text-decoration-line:underline_line-through]",
    code: "rounded-[4px] bg-(--ed-fill-strong) px-1 py-px font-mono text-[0.87em]",
    subscript: "align-sub text-[0.75em]",
    superscript: "align-super text-[0.75em]",
    highlight:
      "rounded-[2px] bg-[color-mix(in_oklab,var(--ed-hue-yellow)_24%,transparent)] text-inherit",
    lowercase: "lowercase",
    uppercase: "uppercase",
    capitalize: "capitalize",
  },
  code: "lexical-code relative my-3 block overflow-x-auto rounded-[8px] border border-(--ed-line) py-3 pe-4 ps-0 font-mono text-[13px] leading-5 [tab-size:2] [white-space:pre] first:mt-0 last:mb-0",
  // A callout is a neutral card: no coloured fills or borders.
  card: "lexical-card relative my-3 grid w-full gap-0.5 rounded-[8px] bg-(--ed-fill) px-4 py-3 text-start transition-[box-shadow] first:mt-0 last:mb-0 data-[current-slot]:shadow-[inset_0_0_0_1px_var(--ed-line-strong)] data-[selected=true]:shadow-[0_0_0_2px_var(--ed-primary)]",
  collapsibleContainer:
    "lexical-collapsible my-1 w-full rounded-[6px] first:mt-0 last:mb-0",
  collapsibleTitle:
    "relative block cursor-pointer list-none rounded-[6px] py-1 pe-2 ps-7 text-start outline-none select-none hover:bg-(--ed-fill) focus-visible:outline-2 focus-visible:outline-(--ed-primary)",
  collapsibleContent: "pt-0.5 pe-2 pb-1 ps-7",
  pullQuote:
    "lexical-pullquote relative my-3 flex flex-col gap-1.5 border-s border-(--ed-ink-2) ps-4 py-0.5 first:mt-0 last:mb-0 data-[selected=true]:rounded-[4px] data-[selected=true]:outline-2 data-[selected=true]:outline-offset-4 data-[selected=true]:outline-(--ed-primary)",
  review:
    "lexical-review relative my-3 rounded-[8px] border border-(--ed-line) px-4 py-3 first:mt-0 last:mb-0",
  codeHighlight: {
    inserted: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    deleted: "bg-red-500/15 text-red-700 dark:text-red-400",
  },
  image: "inline-block w-full max-w-full",
  embedBlock: {
    // Wider than the 4 px caption gap, so a caption reads as part of its block.
    base: "relative my-5 select-none",
    focus: "rounded-[8px] outline-2 outline-offset-2 outline-(--ed-primary)",
  },
  hr: "mx-0 my-6 h-0 border-0 border-t border-(--ed-line)",
  hrSelected: "rounded-full outline-2 outline-offset-4 outline-(--ed-primary)",
  layoutContainer: "lexical-layout-container my-3 grid gap-6",
  // Columns show their edges only while pointed at.
  layoutItem:
    "lexical-layout-item min-w-0 rounded-[6px] p-1 outline-1 -outline-offset-1 outline-transparent outline-dashed hover:outline-(--ed-line-strong)",
  tableScrollableWrapper:
    "lexical-table-scrollable-wrapper relative my-3 w-full overflow-x-auto",
  table: "w-max min-w-full table-fixed caption-bottom border-collapse",
  tableRow: "",
  tableCell:
    "lexical-table-cell relative border border-(--ed-line-strong) px-3 py-2 text-start align-middle outline-none",
  tableCellHeader: "bg-(--ed-fill) text-start font-semibold",
  tableCellSelected: "lexical-table-cell-selected",
  tableSelected: "lexical-table-selected",
  tableSelection: "lexical-table-selection",
  tableAlignment: {
    center: "mx-auto",
    right: "ms-auto",
  },
};

/** Documents are set in the reading size: 15 on 24. */
export const documentTheme: EditorThemeClasses = {
  ...editorTheme,
  root: `${editorTheme.root} text-[15px] leading-6`,
};

/** Comments and other short boxes stay in the body size: 13 on 19. */
export const commentTheme: EditorThemeClasses = {
  ...editorTheme,
  root: `${editorTheme.root} text-[13px] leading-[19px]`,
};
