import { useEffect, useState } from 'react';
import type { Space, Status, TagColor, Task, View } from './types';
import { initialSpaces, initialTasks } from './data';
import { loadState, saveState } from './storage';
import KanbanBoard from './components/KanbanBoard';
import ListView from './components/ListView';
import TableView from './components/TableView';
import GanttView from './components/GanttView';
import CalendarView from './components/CalendarView';
import NotesView from './components/NotesView';
import TaskSheet from './components/TaskSheet';
import SpaceSwitcher from './components/SpaceSwitcher';

const TABS: { id: View; label: string }[] = [
  { id: 'kanban', label: 'Канбан' },
  { id: 'list', label: 'Список' },
  { id: 'table', label: 'Таблица' },
  { id: 'gantt', label: 'Гант' },
  { id: 'calendar', label: 'Календарь' },
  { id: 'notes', label: 'Заметки' },
];

const SPACE_COLORS = ['#007AFF', '#AF52DE', '#34C759', '#FF9500', '#FF3B30', '#5AC8FA'];

const openDashboard = () => {
  chrome.tabs.create({ url: chrome.runtime.getURL('/dashboard.html') });
};

export default function App() {
  const [view, setView] = useState<View>('kanban');
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [spaces, setSpaces] = useState<Space[]>(initialSpaces);
  const [activeSpaceId, setActiveSpaceId] = useState<string>(initialSpaces[0].id);
  const [hydrated, setHydrated] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Загружаем сохранённое состояние один раз, затем сохраняем изменения
  useEffect(() => {
    Promise.all([
      loadState('tasks', initialTasks),
      loadState('spaces', initialSpaces),
      loadState('activeSpace', initialSpaces[0].id),
    ]).then(([savedTasks, savedSpaces, savedSpace]) => {
      // совместимость: задачи без пространства попадают в первое,
      // старый формат dueDay (день декабря) переводим в ISO-дату
      const migrated = savedTasks.map((t) => {
        let out = t.spaceId ? t : { ...t, spaceId: savedSpaces[0]?.id ?? 'personal' };
        const legacy = out as Task & { dueDay?: number | null };
        if (legacy.dueDay !== undefined) {
          const { dueDay, ...rest } = legacy;
          out = {
            ...rest,
            dueDate: dueDay ? `2026-12-${String(dueDay).padStart(2, '0')}` : null,
          };
        }
        return out;
      });
      setTasks(migrated);
      setSpaces(savedSpaces);
      setActiveSpaceId(savedSpace);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) saveState('tasks', tasks);
  }, [tasks, hydrated]);

  useEffect(() => {
    if (hydrated) saveState('spaces', spaces);
  }, [spaces, hydrated]);

  useEffect(() => {
    if (hydrated) saveState('activeSpace', activeSpaceId);
  }, [activeSpaceId, hydrated]);

  const spaceTasks = tasks.filter((t) => t.spaceId === activeSpaceId);

  // Уже использованные теги (имя → цвет) для выпадающего списка в карточке
  const knownTags = Array.from(
    tasks.reduce(
      (m, t) => (m.has(t.tag) ? m : m.set(t.tag, t.tagColor)),
      new Map<string, TagColor>(),
    ),
    ([name, color]) => ({ name, color }),
  );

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

  const createSpace = (name: string) => {
    const id = 'space-' + Date.now();
    const color = SPACE_COLORS[spaces.length % SPACE_COLORS.length];
    setSpaces((ss) => [...ss, { id, name, color }]);
    setActiveSpaceId(id);
  };

  const createTask = () => {
    const id = 'task-' + Date.now();
    setTasks((ts) => [
      {
        id,
        title: 'Новая задача',
        status: 'new',
        spaceId: activeSpaceId,
        tag: 'задача',
        tagColor: 'blue',
        dueDate: null,
        budget: null,
      },
      ...ts,
    ]);
    setSelectedId(id);
  };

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

      <div className="space-row">
        <SpaceSwitcher
          spaces={spaces}
          activeId={activeSpaceId}
          onSelect={setActiveSpaceId}
          onCreate={createSpace}
        />
      </div>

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
          <KanbanBoard tasks={spaceTasks} onMove={moveTask} onOpen={setSelectedId} />
        )}
        {view === 'list' && (
          <ListView tasks={spaceTasks} onToggle={toggleDone} onOpen={setSelectedId} />
        )}
        {view === 'table' && <TableView tasks={spaceTasks} onOpen={setSelectedId} />}
        {view === 'gantt' && <GanttView tasks={spaceTasks} />}
        {view === 'calendar' && <CalendarView tasks={spaceTasks} onOpen={setSelectedId} />}
        {view === 'notes' && <NotesView />}
      </main>

      <button className="fab" title="Новая задача" onClick={createTask}>+</button>

      {selected && (
        <>
          <div className="sheet-backdrop is-open" onClick={() => setSelectedId(null)} />
          <TaskSheet
            key={selected.id}
            task={selected}
            tags={knownTags}
            onClose={() => setSelectedId(null)}
            onUpdate={(patch) => updateTask(selected.id, patch)}
          />
        </>
      )}
    </div>
  );
}
