import type { TagColor, Task } from '../types';

const WINDOW_DAYS = 14; // окно — 2 недели от сегодня
const DEFAULT_LEN = 3; // длительность бара по умолчанию, дней
const DAY_MS = 24 * 60 * 60 * 1000;

const BAR_COLORS: Record<TagColor, string> = {
  blue: 'var(--accent)',
  green: 'var(--green)',
  orange: 'var(--orange)',
  purple: 'var(--purple)',
  red: 'var(--red)',
};

export default function GanttView({ tasks }: { tasks: Task[] }) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const dayMarks = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start.getTime() + i * 2 * DAY_MS);
    return d.getDate();
  });

  const withDates = tasks
    .filter((t) => t.dueDate)
    .map((t) => {
      const due = new Date(t.dueDate! + 'T00:00:00');
      const endOffset = Math.round((due.getTime() - start.getTime()) / DAY_MS) + 1;
      return { task: t, startOffset: endOffset - DEFAULT_LEN };
    })
    .filter((r) => r.startOffset < WINDOW_DAYS && r.startOffset + DEFAULT_LEN > 0)
    .sort((a, b) => a.startOffset - b.startOffset);

  const withoutDates = tasks.filter((t) => !t.dueDate);

  return (
    <div className="gantt">
      <div className="gantt-days">
        {dayMarks.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
      <div className="gantt-rows">
        {withDates.map(({ task, startOffset }) => {
          const left = Math.max(0, startOffset);
          const right = Math.min(WINDOW_DAYS, startOffset + DEFAULT_LEN);
          return (
            <div className="gantt-row" key={task.id}>
              <div className="gantt-label">{task.title}</div>
              <div className="gantt-track">
                <div
                  className="gantt-bar"
                  style={{
                    left: `${(left / WINDOW_DAYS) * 100}%`,
                    width: `${((right - left) / WINDOW_DAYS) * 100}%`,
                    background: BAR_COLORS[task.tagColor] ?? 'var(--accent)',
                  }}
                />
              </div>
            </div>
          );
        })}
        {withoutDates.map((task) => (
          <div className="gantt-row" key={task.id}>
            <div className="gantt-label gantt-label-muted">{task.title}</div>
            <div className="gantt-track" />
          </div>
        ))}
      </div>
      <div className="cal-legend">
        Бар заканчивается в дедлайн задачи · 2 недели от сегодня
      </div>
    </div>
  );
}
