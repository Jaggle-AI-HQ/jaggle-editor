"use client";

import { useLayoutEffect, useRef } from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";

/**
 * Keeps a saved document read-only until it is `ready` (loaded, saved HTML
 * imported, and saving switched on), then makes it editable.
 *
 * Saving starts at `ready`, and edits made before it never count as changes,
 * so text typed in the moment the editor first appears was shown but never
 * saved (jaggle-ai-e2e#78). Read-only, nothing can be typed that would be
 * lost; and the saved HTML is never bootstrapped over a half-typed line.
 *
 * Someone who clicked into the editor while it was loading gets the cursor
 * there as soon as it can be typed in.
 */
export function EditableWhenReadyPlugin({ ready }: { ready: boolean }) {
  const [editor] = useLexicalComposerContext();
  const clickedWhileLoading = useRef(false);

  // A layout effect, so the editor is never drawn editable before it is ready.
  useLayoutEffect(() => {
    if (ready) return;
    editor.setEditable(false);
    // A composer that applies its own `editable` after its children's effects
    // (LexicalComposer does) would undo that: hold it until ready.
    const unregisterEditable = editor.registerEditableListener((editable) => {
      if (editable) editor.setEditable(false);
    });
    const onPointerDown = () => {
      clickedWhileLoading.current = true;
    };
    const unregister = editor.registerRootListener((root, previous) => {
      previous?.removeEventListener("pointerdown", onPointerDown);
      root?.addEventListener("pointerdown", onPointerDown);
    });
    return () => {
      unregisterEditable();
      unregister();
      editor.getRootElement()?.removeEventListener("pointerdown", onPointerDown);
    };
  }, [editor, ready]);

  useLayoutEffect(() => {
    if (!ready) return;
    editor.setEditable(true);
    if (clickedWhileLoading.current) {
      clickedWhileLoading.current = false;
      editor.focus();
    }
  }, [editor, ready]);

  return null;
}
