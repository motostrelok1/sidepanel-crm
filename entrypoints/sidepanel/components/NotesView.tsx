import { useEffect, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { Note } from '../types';
import { initialNotes, stripHtml } from '../data';
import { loadState, saveState } from '../storage';

function NoteEditor({ note, onChange }: { note: Note; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: note.content,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  const cmd = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    fn();
  };

  return (
    <div className="editor">
      <div className="editor-toolbar">
        <button onClick={cmd(() => editor?.chain().focus().toggleBold().run())}>B</button>
        <button onClick={cmd(() => editor?.chain().focus().toggleItalic().run())}>
          <i>I</i>
        </button>
        <button onClick={cmd(() => editor?.chain().focus().toggleStrike().run())}>S</button>
        <span className="tb-sep" />
        <button onClick={cmd(() => editor?.chain().focus().toggleBulletList().run())}>
          • Список
        </button>
        <button onClick={cmd(() => editor?.chain().focus().toggleHeading({ level: 2 }).run())}>
          H2
        </button>
      </div>
      <EditorContent editor={editor} className="editor-body" />
    </div>
  );
}

export default function NotesView() {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [hydrated, setHydrated] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    loadState('notes', initialNotes).then((saved) => {
      setNotes(saved);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) saveState('notes', notes);
  }, [notes, hydrated]);

  const active = notes.find((n) => n.id === activeId) ?? null;

  const updateNote = (id: string, patch: Partial<Note>) =>
    setNotes((ns) =>
      ns.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: 'только что' } : n)),
    );

  const addNote = () => {
    const id = 'n' + Date.now();
    setNotes((ns) => [
      { id, title: 'Новая заметка', content: '<p></p>', updatedAt: 'только что' },
      ...ns,
    ]);
    setActiveId(id);
  };

  const removeNote = (id: string) => {
    setNotes((ns) => ns.filter((n) => n.id !== id));
    setActiveId(null);
  };

  if (active) {
    return (
      <div>
        <div className="note-detail-head">
          <button className="icon-btn" onClick={() => setActiveId(null)}>←</button>
          <button className="note-delete" onClick={() => removeNote(active.id)}>
            Удалить
          </button>
        </div>
        <input
          className="note-title-input"
          value={active.title}
          onChange={(e) => updateNote(active.id, { title: e.target.value })}
          placeholder="Название заметки"
        />
        <NoteEditor
          key={active.id}
          note={active}
          onChange={(html) => updateNote(active.id, { content: html })}
        />
      </div>
    );
  }

  return (
    <div>
      <button className="note-add" onClick={addNote}>+ Новая заметка</button>
      {notes.map((note) => (
        <article key={note.id} className="note-card" onClick={() => setActiveId(note.id)}>
          <div className="note-card-title">{note.title}</div>
          <div className="note-card-excerpt">{stripHtml(note.content).slice(0, 90)}…</div>
          <div className="note-card-date">{note.updatedAt}</div>
        </article>
      ))}
    </div>
  );
}
