import type { Task } from '../types';

const WINDOW_DAYS = 14; // 1–14 декабря
const BAR_COLORS: Record<string, string> = {
  blue: 'var(--accent)',
  green: 'var(--green)',
  orange: 'var(--orange)',
  purple: 'var(--purple)',
  red: 'var(--red)',
};

export default function GanttView({ tasks }: { tasks: Task[] }) {
  const rows = tasks.filter((t) => t.gantt);
  const dayMarks = [1, 3, 5, 7, 9, 11, 13];

  return (
    <div className="gantt">
      <div className="gantt-days">
        {dayMarks.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="gantt-rows">
        {rows.map((task) => {
          const left = ((task.gantt!.start - 1) / WINDOW_DAYS) * 100;
          const width = (task.gantt!.length / WINDOW_DAYS) * 100;
          return (
            <div className="gantt-row" key={task.id}>
              <div className="gantt-label">{task.title}</div>
              <div className="gantt-track">
                <div
                  className="gantt-bar"
                  style={{
                    left: `${left}%`,
                    width: `${width}%`,
                    background: BAR_COLORS[task.tagColor] ?? 'var(--accent)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
