import { useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { Attachment, Task } from '../types';
import { fmtDue, fmtMoney } from '../data';

interface Props {
  task: Task;
  onClose: () => void;
  onUpdate: (patch: Partial<Task>) => void;
}

export default function TaskSheet({ task, onClose, onUpdate }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editor = useEditor({
    extensions: [StarterKit],
    content: task.description ?? '<p>Добавьте описание…</p>',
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
        <span className={`pill pill-${task.tagColor}`}>{task.tag}</span>
        <button className="icon-btn" onClick={onClose}>✕</button>
      </div>
      <h2 className="sheet-title">{task.title}</h2>
      <div className="sheet-props">
        <div className="prop">
          <span>Статус</span>
          <b>
            {task.status === 'new'
              ? 'Новая'
              : task.status === 'doing'
                ? 'В работе'
                : 'Готово'}
          </b>
        </div>
        <div className="prop">
          <span>Дедлайн</span>
          <b>{fmtDue(task.dueDay)}</b>
        </div>
        <div className="prop">
          <span>Бюджет</span>
          <b>{task.budget !== null ? fmtMoney(task.budget) : '—'}</b>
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
