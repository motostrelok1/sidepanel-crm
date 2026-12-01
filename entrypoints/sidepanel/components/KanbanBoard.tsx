import type { Status, Task } from '../types';
import { fmtDue } from '../data';

const COLUMNS: { id: Status; title: string; color: string }[] = [
  { id: 'new', title: 'Новые', color: 'var(--purple)' },
  { id: 'doing', title: 'В работе', color: 'var(--accent)' },
  { id: 'done', title: 'Готово', color: 'var(--green)' },
];

function AttachmentBadges({ task }: { task: Task }) {
  if (!task.attachments || task.attachments.length === 0) return null;
  const count = (kind: string) => task.attachments!.filter((a) => a.kind === kind).length;
  const badges: [string, string, number][] = [
    ['image', '🖼', count('image')],
    ['link', '🔗', count('link')],
    ['media', '🎬', count('media')],
  ];
  return (
    <div className="card-foot">
      {badges.map(([kind, icon, n]) =>
        n > 0 ? (
          <span className="attach" key={kind}>
            {icon} {n}
          </span>
        ) : null,
      )}
    </div>
  );
}

interface Props {
  tasks: Task[];
  onMove: (id: string, status: Status) => void;
  onOpen: (id: string) => void;
}

export default function KanbanBoard({ tasks, onMove, onOpen }: Props) {
  return (
    <div className="board">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);
        return (
          <div
            key={col.id}
            className="column"
            onDragOver={(e) => {
              e.preventDefault();
              e.currentTarget.classList.add('drag-over');
            }}
            onDragLeave={(e) => e.currentTarget.classList.remove('drag-over')}
            onDrop={(e) => {
              e.preventDefault();
              e.currentTarget.classList.remove('drag-over');
              const id = e.dataTransfer.getData('text/task-id');
              if (id) onMove(id, col.id);
            }}
          >
            <div className="column-head">
              <span className="column-dot" style={{ background: col.color }} />
              <span className="column-title">{col.title}</span>
              <span className="column-count">{colTasks.length}</span>
              <button className="column-add">+</button>
            </div>
            <div className="cards">
              {colTasks.map((task) => (
                <article
                  key={task.id}
                  className={'card' + (task.status === 'done' ? ' is-done' : '')}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/task-id', task.id);
                    e.currentTarget.classList.add('dragging');
                  }}
                  onDragEnd={(e) => e.currentTarget.classList.remove('dragging')}
                  onClick={() => onOpen(task.id)}
                >
                  <div className="card-title">{task.title}</div>
                  <div className="card-meta">
                    <span className={`pill pill-${task.tagColor}`}>{task.tag}</span>
                    {task.dueDate !== null && (
                      <span className="card-date">{fmtDue(task.dueDate)}</span>
                    )}
                  </div>
                  <AttachmentBadges task={task} />
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
