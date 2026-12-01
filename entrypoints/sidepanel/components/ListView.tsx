import type { Task } from '../types';
import { fmtDue } from '../data';

interface Props {
  tasks: Task[];
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
}

const GROUPS: { title: string; match: (t: Task) => boolean }[] = [
  { title: 'Просроченные', match: (t) => !!t.overdue && t.status !== 'done' },
  { title: 'Активные', match: (t) => !t.overdue && t.status !== 'done' },
  { title: 'Готово', match: (t) => t.status === 'done' },
];

export default function ListView({ tasks, onToggle, onOpen }: Props) {
  return (
    <div>
      {GROUPS.map((group) => {
        const groupTasks = tasks.filter(group.match);
        if (groupTasks.length === 0) return null;
        return (
          <div className="list-group" key={group.title}>
            <div className="list-group-title">{group.title}</div>
            {groupTasks.map((task) => (
              <label
                key={task.id}
                className={'list-row' + (task.status === 'done' ? ' is-checked' : '')}
              >
                <input
                  type="checkbox"
                  checked={task.status === 'done'}
                  onChange={() => onToggle(task.id)}
                />
                <span className="list-title" onClick={() => onOpen(task.id)}>
                  {task.title}
                </span>
                {task.dueDate !== null && (
                  <span className="card-date">{fmtDue(task.dueDate)}</span>
                )}
                <span className={`pill pill-${task.tagColor}`}>{task.tag}</span>
              </label>
            ))}
          </div>
        );
      })}
    </div>
  );
}
