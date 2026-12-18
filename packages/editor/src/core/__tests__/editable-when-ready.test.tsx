// @vitest-environment happy-dom
import { act } from "react";

import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { createRoot, type Root } from "react-dom/client";
import { $createParagraphNode, $getRoot, type LexicalEditor } from "lexical";
import { afterEach, describe, expect, it, vi } from "vitest";

import { EditableWhenReadyPlugin } from "../document/editable-when-ready";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let mounted: { root: Root; container: HTMLElement } | null = null;

afterEach(async () => {
  if (mounted) {
    await act(async () => mounted!.root.unmount());
    mounted.container.remove();
    mounted = null;
  }
});

async function setup(ready: boolean) {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  mounted = { root, container };
  let editor!: LexicalEditor;
  const draw = (isReady: boolean) =>
    act(async () => {
      root.render(
        <LexicalComposer
          initialConfig={{
            namespace: "test",
            onError: (error) => {
              throw error;
            },
            editorState: (created) => {
              editor = created;
              $getRoot().append($createParagraphNode());
            },
          }}
        >
          <ContentEditable aria-label="Description editor" />
          <EditableWhenReadyPlugin ready={isReady} />
        </LexicalComposer>,
      );
    });
  await draw(ready);
  const element = () => container.querySelector<HTMLElement>("[aria-label='Description editor']")!;
  return { editor: () => editor, element, setReady: (isReady: boolean) => draw(isReady) };
}

describe("EditableWhenReadyPlugin", () => {
  it("draws the document read-only until it is ready, then editable", async () => {
    const view = await setup(false);
    expect(view.editor().isEditable()).toBe(false);
    expect(view.element().getAttribute("contenteditable")).toBe("false");
    expect(view.element().getAttribute("aria-readonly")).toBe("true");

    await view.setReady(true);
    expect(view.editor().isEditable()).toBe(true);
    expect(view.element().getAttribute("contenteditable")).toBe("true");
    expect(view.element().hasAttribute("aria-readonly")).toBe(false);
  });

  it("is editable at once when the document is already ready", async () => {
    const view = await setup(true);
    expect(view.editor().isEditable()).toBe(true);
  });

  it("puts the cursor in once ready when the person clicked while it loaded", async () => {
    const view = await setup(false);
    const focus = vi.spyOn(view.editor(), "focus");
    view.element().dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await view.setReady(true);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it("does not take the focus when nobody clicked while it loaded", async () => {
    const view = await setup(false);
    const focus = vi.spyOn(view.editor(), "focus");
    await view.setReady(true);
    expect(focus).not.toHaveBeenCalled();
  });
});
