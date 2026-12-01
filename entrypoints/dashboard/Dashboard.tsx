import { initialNotes, initialSpaces, initialTasks, fmtDue, fmtMoney, stripHtml } from '../sidepanel/data';
import GanttView from '../sidepanel/components/GanttView';

const spaceColor = (id: string) =>
  initialSpaces.find((s) => s.id === id)?.color ?? 'var(--muted)';

const COLUMNS = [
  { id: 'new', title: 'Новые', color: 'var(--purple)' },
  { id: 'doing', title: 'В работе', color: 'var(--accent)' },
  { id: 'done', title: 'Готово', color: 'var(--green)' },
] as const;

export default function Dashboard() {
  const tasks = initialTasks;
  const active = tasks.filter((t) => t.status !== 'done');
  const overdue = active.filter((t) => t.overdue);
  const done = tasks.filter((t) => t.status === 'done');
  const budget = active.reduce((s, t) => s + (t.budget ?? 0), 0);
  const upcoming = active
    .filter((t) => t.dueDate !== null)
    .sort((a, b) => (a.dueDate! < b.dueDate! ? -1 : 1));

  return (
    <div className="dash">
      <header className="dash-header">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-name">Sidepanel CRM</span>
        </div>
        <span className="dash-date">1 декабря 2026</span>
      </header>

      <div className="dash-metrics">
        <div className="metric">
          <span className="metric-value">{active.length}</span>
          <span className="metric-label">Активные задачи</span>
        </div>
        <div className="metric">
          <span className="metric-value" style={{ color: 'var(--red)' }}>
            {overdue.length}
          </span>
          <span className="metric-label">Просрочено</span>
        </div>
        <div className="metric">
          <span className="metric-value">{fmtMoney(budget)}</span>
          <span className="metric-label">Бюджет в работе</span>
        </div>
        <div className="metric">
          <span className="metric-value" style={{ color: '#1F8F3F' }}>
            {done.length}
          </span>
          <span className="metric-label">Выполнено</span>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-widget">
          <div className="dash-widget-title">Канбан</div>
          <div className="dash-kanban">
            {COLUMNS.map((col) => {
              const colTasks = tasks.filter((t) => t.status === col.id);
              return (
                <div className="column" key={col.id}>
                  <div className="column-head">
                    <span className="column-dot" style={{ background: col.color }} />
                    <span className="column-title">{col.title}</span>
                    <span className="column-count">{colTasks.length}</span>
                  </div>
                  <div className="cards">
                    {colTasks.map((task) => (
                      <article
                        key={task.id}
                        className={'card' + (task.status === 'done' ? ' is-done' : '')}
                      >
                        <div className="card-title">{task.title}</div>
                        <div className="card-meta">
                          <span
                            className="space-dot"
                            style={{ background: spaceColor(task.spaceId) }}
                          />
                          <span className={`pill pill-${task.tagColor}`}>{task.tag}</span>
                          {task.dueDate !== null && (
                            <span className="card-date">{fmtDue(task.dueDate)}</span>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dash-widget">
          <div className="dash-widget-title">Ближайшие дедлайны</div>
          {upcoming.map((task) => (
            <div className="list-row" key={task.id}>
              <span
                className="column-dot"
                style={{
                  background: task.overdue ? 'var(--red)' : 'var(--accent)',
                  flexShrink: 0,
                }}
              />
              <span className="list-title">{task.title}</span>
              <span className="card-date">{fmtDue(task.dueDate)}</span>
            </div>
          ))}
        </div>

        <div className="dash-widget dash-wide">
          <div className="dash-widget-title">Гант · ближайшие 2 недели</div>
          <GanttView tasks={tasks} />
        </div>

        <div className="dash-widget">
          <div className="dash-widget-title">Заметки</div>
          {initialNotes.map((note) => (
            <div className="note-card" key={note.id}>
              <div className="note-card-title">{note.title}</div>
              <div className="note-card-excerpt">{stripHtml(note.content).slice(0, 90)}…</div>
              <div className="note-card-date">{note.updatedAt}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
