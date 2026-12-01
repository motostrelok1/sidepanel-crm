import { useEffect, useState } from 'react';
import type { Status, Task, View } from './types';
import { initialTasks } from './data';
import { loadState, saveState } from './storage';
import KanbanBoard from './components/KanbanBoard';
import ListView from './components/ListView';
import TableView from './components/TableView';
import GanttView from './components/GanttView';
import CalendarView from './components/CalendarView';
import NotesView from './components/NotesView';
import TaskSheet from './components/TaskSheet';

const TABS: { id: View; label: string }[] = [
  { id: 'kanban', label: 'Канбан' },
  { id: 'list', label: 'Список' },
  { id: 'table', label: 'Таблица' },
  { id: 'gantt', label: 'Гант' },
  { id: 'calendar', label: 'Календарь' },
  { id: 'notes', label: 'Заметки' },
];

const openDashboard = () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('/dashboard.html') });
};

export default function App() {
  const [view, setView] = useState<View>('kanban');
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [hydrated, setHydrated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Загружаем сохранённые задачи один раз, затем сохраняем каждое изменение
  useEffect(() => {
    loadState('tasks', initialTasks).then((saved) => {
      setTasks(saved);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) saveState('tasks', tasks);
  }, [tasks, hydrated]);

  const moveTask = (id: string, status: Status) =>
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, status } : t)));

  const toggleDone = (id: string) =>
    setTasks((ts) =>
      ts.map((t) =>
        t.id === id ? { ...t, status: t.status === 'done' ? 'doing' : 'done' } : t,
      ),
    );

  const updateTask = (id: string, patch: Partial<Task>) =>
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  const selected = tasks.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="panel">
      <header className="header">
        <div className="brand">
          <span className="brand-dot" />
          <span className="brand-name">Sidepanel CRM</span>
        </div>
        <div className="header-actions">
          <button className="icon-btn" title="Открыть дашборд" onClick={openDashboard}>⤢</button>
          <button className="icon-btn" title="Поиск">⌕</button>
          <button className="avatar" title="Профиль">АД</button>
        </div>
      </header>

      <nav className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={'tab' + (view === tab.id ? ' is-active' : '')}
            onClick={() => setView(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="content">
        {view === 'kanban' && (
          <KanbanBoard tasks={tasks} onMove={moveTask} onOpen={setSelectedId} />
        )}
        {view === 'list' && (
          <ListView tasks={tasks} onToggle={toggleDone} onOpen={setSelectedId} />
        )}
        {view === 'table' && <TableView tasks={tasks} onOpen={setSelectedId} />}
        {view === 'gantt' && <GanttView tasks={tasks} />}
        {view === 'calendar' && <CalendarView tasks={tasks} />}
        {view === 'notes' && <NotesView />}
      </main>

      <button className="fab" title="Новая задача">+</button>

      {selected && (
        <>
          <div className="sheet-backdrop is-open" onClick={() => setSelectedId(null)} />
          <TaskSheet
            task={selected}
            onClose={() => setSelectedId(null)}
            onUpdate={(patch) => updateTask(selected.id, patch)}
          />
        </>
      )}
    </div>
  );
}
