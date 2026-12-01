import { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { Attachment, Status, TagColor, Task } from '../types';

const TAG_COLORS: { id: TagColor; color: string }[] = [
  { id: 'blue', color: 'var(--accent)' },
  { id: 'green', color: 'var(--green)' },
  { id: 'orange', color: 'var(--orange)' },
  { id: 'purple', color: 'var(--purple)' },
  { id: 'red', color: 'var(--red)' },
];

interface Props {
  task: Task;
  tags: { name: string; color: TagColor }[];
  onClose: () => void;
  onUpdate: (patch: Partial<Task>) => void;
}

export default function TaskSheet({ task, tags, onClose, onUpdate }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [tagOpen, setTagOpen] = useState(false);
  const editor = useEditor({
    extensions: [StarterKit],
    content: task.description ?? '<p>Добавьте описание…</p>',
    onUpdate: ({ editor }) => onUpdate({ description: editor.getHTML() }),
  });

  const cmd = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    fn();
  };

  const attachments = task.attachments ?? [];

  const addAttachments = (items: Attachment[]) =>
    onUpdate({ attachments: [...attachments, ...items] });

  const removeAttachment = (id: string) =>
    onUpdate({ attachments: attachments.filter((a) => a.id !== id) });

  const onFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        addAttachments([
          {
            id: 'att-' + Date.now() + '-' + file.name,
            kind: file.type.startsWith('image/') ? 'image' : 'media',
            name: file.name,
            src: String(reader.result),
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const addLink = () => {
    const url = window.prompt('URL ссылки:', 'https://');
    if (!url || url === 'https://') return;
    addAttachments([
      {
        id: 'att-' + Date.now(),
        kind: 'link',
        name: url.replace(/^https?:\/\//, ''),
        src: url,
      },
    ]);
  };

  return (
    <div className="sheet is-open">
      <div className="sheet-handle" />
      <div className="sheet-head">
        <button
          className={`pill pill-${task.tagColor} tag-btn`}
          title="Изменить тег"
          onClick={() => setTagOpen((o) => !o)}
        >
          {task.tag}
        </button>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>
      {tagOpen && (
        <div className="tag-editor-wrap">
          {tags.length > 0 && (
            <div className="tag-list">
              {tags.map((t) => (
                <button
                  key={t.name}
                  className={`pill pill-${t.color} tag-btn`}
                  onClick={() => onUpdate({ tag: t.name, tagColor: t.color })}
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
          <div className="tag-editor">
            <input
              className="tag-input"
              value={task.tag}
              placeholder="Новый тег…"
              onChange={(e) => onUpdate({ tag: e.target.value })}
            />
            <div className="tag-colors">
              {TAG_COLORS.map((c) => (
                <button
                  key={c.id}
                  className={
                    'tag-color' + (task.tagColor === c.id ? ' is-active' : '')
                  }
                  style={{ background: c.color }}
                  title={c.id}
                  onClick={() => onUpdate({ tagColor: c.id })}
                />
              ))}
            </div>
          </div>
        </div>
      )}
      <input
        className="sheet-title-input"
        value={task.title}
        placeholder="Название задачи"
        onChange={(e) => onUpdate({ title: e.target.value })}
      />

      <div className="sheet-props">
        <div className="prop">
          <span>Статус</span>
          <select
            className="prop-input"
            value={task.status}
            onChange={(e) => onUpdate({ status: e.target.value as Status })}
          >
            <option value="new">Новая</option>
            <option value="doing">В работе</option>
            <option value="done">Готово</option>
          </select>
        </div>
        <div className="prop">
          <span>Дедлайн</span>
          <input
            className="prop-input"
            type="date"
            value={task.dueDate ?? ''}
            onChange={(e) => onUpdate({ dueDate: e.target.value || null })}
          />
        </div>
        <div className="prop">
          <span>Бюджет, ₽</span>
          <input
            className="prop-input"
            type="number"
            min="0"
            step="1000"
            placeholder="—"
            value={task.budget ?? ''}
            onChange={(e) =>
              onUpdate({ budget: e.target.value === '' ? null : Number(e.target.value) })
            }
          />
        </div>
      </div>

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
          <button
            onClick={cmd(() => editor?.chain().focus().toggleHeading({ level: 2 }).run())}
          >
            H2
          </button>
        </div>
        <EditorContent editor={editor} className="editor-body" />
      </div>

      <div className="attachments">
        <div className="attach-title">Вложения</div>
        <div className="attach-row">
          {attachments.map((att) => (
            <div className="attach-item" key={att.id}>
              {att.kind === 'image' ? (
                <span className="attach-img">
                  <img src={att.src} alt={att.name} />
                </span>
              ) : att.kind === 'link' ? (
                <a
                  className="attach-chip"
                  href={att.src}
                  target="_blank"
                  rel="noreferrer"
                >
                  🔗 {att.name}
                </a>
              ) : (
                <span className="attach-chip">🎬 {att.name}</span>
              )}
              <button
                className="attach-x"
                title="Удалить"
                onClick={() => removeAttachment(att.id)}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <div className="attach-actions">
          <button className="attach-btn" onClick={() => fileInputRef.current?.click()}>
            + Картинка / файл
          </button>
          <button className="attach-btn" onClick={addLink}>+ Ссылка</button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              onFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      </div>
    </div>
  );
}
