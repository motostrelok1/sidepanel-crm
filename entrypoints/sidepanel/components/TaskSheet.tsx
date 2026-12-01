import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import type { Task } from '../types';
import { fmtDue, fmtMoney } from '../data';

interface Props {
  task: Task;
  onClose: () => void;
}

export default function TaskSheet({ task, onClose }: Props) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: task.description ?? '<p>Добавьте описание…</p>',
  });

  const cmd = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    fn();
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
          {task.attachments?.images ? <div className="attach-img" /> : null}
          {task.attachments?.links ? (
            <div className="attach-chip">🔗 figma.com/sidepanel-crm</div>
          ) : null}
          {task.attachments?.media ? (
            <div className="attach-chip">🎬 demo.mp4</div>
          ) : null}
          {!task.attachments && <div className="attach-chip">+ Прикрепить</div>}
        </div>
      </div>
    </div>
  );
}
