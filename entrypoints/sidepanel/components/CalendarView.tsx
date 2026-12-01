import type { Task } from '../types';

const DAYS_IN_MONTH = 31; // декабрь 2026
const FIRST_WEEKDAY_OFFSET = 1; // 1 декабря 2026 — вторник (пн = 0)
const CAL_YEAR = 2026;
const CAL_MONTH = 12;
const TODAY = new Date().getDate();

export default function CalendarView({ tasks }: { tasks: Task[] }) {
  const daysWithTasks = new Set(
    tasks
      .map((t) => t.dueDate)
      .filter((d): d is string => d !== null)
      .map((iso) => new Date(iso + 'T00:00:00'))
      .filter((d) => d.getFullYear() === CAL_YEAR && d.getMonth() + 1 === CAL_MONTH)
      .map((d) => d.getDate()),
  );

  const cells: (number | null)[] = [
    ...Array.from({ length: FIRST_WEEKDAY_OFFSET }, () => null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ];

  return (
    <div>
      <div className="cal-head">
        <button className="icon-btn">‹</button>
        <span className="cal-title">Декабрь 2026</span>
        <button className="icon-btn">›</button>
      </div>
      <div className="cal-grid cal-week">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="cal-grid">
        {cells.map((day, i) => (
          <div
            key={i}
            className={
              'cal-day' +
              (day === null ? ' is-other' : '') +
              (day === TODAY ? ' is-today' : '')
            }
          >
            {day ?? ''}
            {day !== null && daysWithTasks.has(day) && <span className="dot" />}
          </div>
        ))}
      </div>
      <div className="cal-legend">● — есть задачи</div>
    </div>
  );
}
