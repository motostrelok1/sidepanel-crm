import type { Note, Space, Task } from './types';

export const initialSpaces: Space[] = [
  { id: 'personal', name: 'Личное', color: '#34C759' },
  { id: 'work', name: 'Работа', color: '#007AFF' },
  { id: 'freelance', name: 'Фриланс', color: '#AF52DE' },
];

const DEMO_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 56'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0' stop-color='%235AC8FA'/%3E%3Cstop offset='0.6' stop-color='%23007AFF'/%3E%3Cstop offset='1' stop-color='%23AF52DE'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='56' height='56' fill='url(%23g)'/%3E%3C/svg%3E";

export const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Бриф от клиента «Альфа»',
    status: 'new',
    spaceId: 'freelance',
    tag: 'клиент',
    tagColor: 'purple',
    dueDate: '2026-12-03',
    budget: null,
    attachments: [
      { id: 'a1', kind: 'image', name: 'brief.png', src: DEMO_IMAGE },
      { id: 'a2', kind: 'link', name: 'figma.com/sidepanel-crm', src: 'https://figma.com' },
    ],
    description: '<p>Разобрать бриф, выписать вопросы и ответить клиенту.</p>',
  },
  {
    id: '2',
    title: 'Обновить прайс на декабрь',
    status: 'new',
    spaceId: 'work',
    tag: 'продажи',
    tagColor: 'blue',
    dueDate: '2026-12-05',
    budget: null,
    gantt: { start: 4, length: 3 },
  },
  {
    id: '3',
    title: 'Созвон с подрядчиком',
    status: 'new',
    spaceId: 'freelance',
    tag: 'срочно',
    tagColor: 'orange',
    dueDate: '2026-12-01',
    budget: null,
    overdue: true,
  },
  {
    id: '4',
    title: 'Прототип боковой панели',
    status: 'doing',
    spaceId: 'personal',
    tag: 'дизайн',
    tagColor: 'blue',
    dueDate: '2026-12-02',
    budget: 120000,
    attachments: [
      { id: 'a3', kind: 'image', name: 'mockup.png', src: DEMO_IMAGE },
      { id: 'a4', kind: 'media', name: 'demo.mp4', src: '' },
    ],
    gantt: { start: 1, length: 4 },
    description:
      '<p>Собрать интерактивный макет панели: <b>канбан</b>, список, таблица с суммами, гант и календарь.</p><p>Стиль — мягкий светлый, акцент <b>#007AFF</b>.</p>',
  },
  {
    id: '5',
    title: 'Договор с «Вектор»',
    status: 'doing',
    spaceId: 'work',
    tag: 'документы',
    tagColor: 'green',
    dueDate: '2026-12-08',
    budget: 85000,
    gantt: { start: 5, length: 5 },
  },
  {
    id: '6',
    title: 'Отчёт за ноябрь',
    status: 'doing',
    spaceId: 'work',
    tag: 'просрочен',
    tagColor: 'red',
    dueDate: '2026-12-01',
    budget: 15000,
    overdue: true,
  },
  {
    id: '7',
    title: 'Логотип для лендинга',
    status: 'done',
    spaceId: 'freelance',
    tag: 'дизайн',
    tagColor: 'blue',
    dueDate: null,
    budget: 40000,
  },
  {
    id: '8',
    title: 'Оплата от «Гамма»',
    status: 'done',
    spaceId: 'work',
    tag: 'финансы',
    tagColor: 'green',
    dueDate: null,
    budget: 210000,
  },
];

export const fmtMoney = (n: number) => n.toLocaleString('ru-RU') + ' ₽';

/** Форматирует ISO-дату (YYYY-MM-DD) как «3 дек» */
export const fmtDue = (iso: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
};

export const initialNotes: Note[] = [
  {
    id: 'n1',
    title: 'Идеи для CRM v0.2',
    content:
      '<h2>Идеи для CRM v0.2</h2><p><b>Теги</b> с цветами, быстрые фильтры по клиентам.</p><ul><li>Шаблоны задач</li><li>Напоминания в браузере</li><li>Экспорт таблицы в CSV</li></ul>',
    updatedAt: 'сегодня',
  },
  {
    id: 'n2',
    title: 'Контакты подрядчиков',
    content:
      '<h2>Контакты подрядчиков</h2><p>Дизайн — Маша, разработка — Игорь. Прайсы обновить к <b>5 декабря</b>.</p>',
    updatedAt: 'вчера',
  },
];

export const stripHtml = (html: string) =>
  html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
