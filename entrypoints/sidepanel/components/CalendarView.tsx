import { useMemo, useState } from 'react';
import type { Task } from '../types';

const DAYS_IN_MONTH = 31; // декабрь 2026
const FIRST_WEEKDAY_OFFSET = 1; // 1 декабря 2026 — вторник (пн = 0)
const CAL_YEAR = 2026;
const CAL_MONTH = 12;
const TODAY = new Date().getDate();

interface Props {
  tasks: Task[];
  onOpen: (id: string) => void;
}

export default function CalendarView({ tasks, onOpen }: Props) {
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const tasksByDay = useMemo(() => {
    const map = new Map<number, Task[]>();
    tasks.forEach((t) => {
      if (!t.dueDate) return;
      const d = new Date(t.dueDate + 'T00:00:00');
      if (d.getFullYear() !== CAL_YEAR || d.getMonth() + 1 !== CAL_MONTH) return;
      const day = d.getDate();
      map.set(day, [...(map.get(day) ?? []), t]);
    });
    return map;
  }, [tasks]);

  const cells: (number | null)[] = [
    ...Array.from({ length: FIRST_WEEKDAY_OFFSET }, () => null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, i) => i + 1),
  ];

  const onDayClick = (day: number | null) => {
    if (day === null) return;
    const dayTasks = tasksByDay.get(day) ?? [];
    if (dayTasks.length === 0) return;
    if (dayTasks.length === 1) {
      onOpen(dayTasks[0].id);
      return;
    }
    setSelectedDay(day);
  };

  const selectedTasks = selectedDay !== null ? tasksByDay.get(selectedDay) ?? [] : [];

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
              (day === TODAY ? ' is-today' : '') +
              (day !== null && day === selectedDay ? ' is-selected' : '')
            }
            onClick={() => onDayClick(day)}
          >
            {day ?? ''}
            {day !== null && tasksByDay.has(day) && <span className="dot" />}
          </div>
        ))}
      </div>

      {selectedTasks.length > 0 && (
        <div className="cal-day-pop">
          <div className="cal-day-pop-head">
            <span>{selectedDay} декабря</span>
            <button className="icon-btn" onClick={() => setSelectedDay(null)}>✕</button>
          </div>
          {selectedTasks.map((task) => (
            <button
              key={task.id}
              className="cal-day-task"
              onClick={() => {
                onOpen(task.id);
                setSelectedDay(null);
              }}
            >
              <span className={`pill pill-${task.tagColor}`}>{task.tag}</span>
              <span className="cal-day-task-title">{task.title}</span>
            </button>
          ))}
        </div>
      )}

      <div className="cal-legend">● — есть задачи · клик по дню открывает задачи</div>
    </div>
  );
}
