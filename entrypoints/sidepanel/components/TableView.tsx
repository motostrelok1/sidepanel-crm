import { useMemo, useState } from 'react';
import type { Task } from '../types';
import { fmtDue, fmtMoney } from '../data';

type Filter = 'all' | 'active' | 'overdue';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активные' },
  { id: 'overdue', label: 'Просроченные' },
];

interface Props {
  tasks: Task[];
  onOpen: (id: string) => void;
}

export default function TableView({ tasks, onOpen }: Props) {
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(
    () =>
      tasks.filter((t) => {
        if (filter === 'active') return t.status !== 'done';
        if (filter === 'overdue') return !!t.overdue && t.status !== 'done';
        return true;
      }),
    [tasks, filter],
  );

  const sum = useMemo(
    () => visible.reduce((acc, t) => acc + (t.budget ?? 0), 0),
    [visible],
  );

  return (
    <div>
      <div className="filters">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={'chip' + (filter === f.id ? ' is-active' : '')}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Задача</th>
              <th>Статус</th>
              <th>Бюджет</th>
              <th>Дедлайн</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((task) => (
              <tr key={task.id} onClick={() => onOpen(task.id)}>
                <td>{task.title}</td>
                <td>
                  <span className={`pill pill-${task.tagColor}`}>{task.tag}</span>
                </td>
                <td className="num">
                  {task.budget !== null ? fmtMoney(task.budget) : '—'}
                </td>
                <td className="num">{fmtDue(task.dueDate)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Итого</td>
              <td></td>
              <td className="num">{fmtMoney(sum)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
