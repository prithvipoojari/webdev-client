"use client";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect } from "react";

type RichTextEditorProps = {
  id?: string;
  labelledBy?: string;
  value: string;
  onChange: (html: string) => void;
};

const toolClass = "rounded border border-neutral-300 bg-white px-2.5 py-1 text-sm hover:bg-neutral-100 aria-pressed:bg-neutral-200 disabled:opacity-60";

export default function RichTextEditor({ id, labelledBy, value, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        ...(id ? { id } : {}),
        ...(labelledBy ? { "aria-labelledby": labelledBy } : { "aria-label": "Rich text" }),
        role: "textbox",
        "aria-multiline": "true",
        class: "min-h-36 px-3 py-2 text-sm outline-none [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor?.isActive("bold") ?? false,
      italic: editor?.isActive("italic") ?? false,
      bulletList: editor?.isActive("bulletList") ?? false,
    }),
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== value) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
  }, [editor, value]);

  return (
    <div className="rounded border border-neutral-300 bg-white focus-within:ring-2 focus-within:ring-blue-600">
      <div role="group" aria-label="Text formatting" className="flex flex-wrap gap-2 rounded-t border-b border-neutral-300 bg-neutral-50 p-2">
        <button
          type="button"
          className={toolClass}
          aria-pressed={active?.bold ?? false}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        >
          Bold
        </button>
        <button
          type="button"
          className={toolClass}
          aria-pressed={active?.italic ?? false}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        >
          Italic
        </button>
        <button
          type="button"
          className={toolClass}
          aria-pressed={active?.bulletList ?? false}
          disabled={!editor}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        >
          Bulleted list
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
