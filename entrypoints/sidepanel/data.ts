import type { Note, Task } from './types';

export const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Бриф от клиента «Альфа»',
    status: 'new',
    tag: 'клиент',
    tagColor: 'purple',
    dueDay: 3,
    budget: null,
    attachments: { images: 2, links: 1 },
    description: '<p>Разобрать бриф, выписать вопросы и ответить клиенту.</p>',
  },
  {
    id: '2',
    title: 'Обновить прайс на декабрь',
    status: 'new',
    tag: 'продажи',
    tagColor: 'blue',
    dueDay: 5,
    budget: null,
    gantt: { start: 4, length: 3 },
  },
  {
    id: '3',
    title: 'Созвон с подрядчиком',
    status: 'new',
    tag: 'срочно',
    tagColor: 'orange',
    dueDay: 1,
    budget: null,
    overdue: true,
  },
  {
    id: '4',
    title: 'Прототип боковой панели',
    status: 'doing',
    tag: 'дизайн',
    tagColor: 'blue',
    dueDay: 2,
    budget: 120000,
    attachments: { images: 4, media: 1 },
    gantt: { start: 1, length: 4 },
    description:
      '<p>Собрать интерактивный макет панели: <b>канбан</b>, список, таблица с суммами, гант и календарь.</p><p>Стиль — мягкий светлый, акцент <b>#007AFF</b>.</p>',
  },
  {
    id: '5',
    title: 'Договор с «Вектор»',
    status: 'doing',
    tag: 'документы',
    tagColor: 'green',
    dueDay: 8,
    budget: 85000,
    gantt: { start: 5, length: 5 },
  },
  {
    id: '6',
    title: 'Отчёт за ноябрь',
    status: 'doing',
    tag: 'просрочен',
    tagColor: 'red',
    dueDay: 1,
    budget: 15000,
    overdue: true,
  },
  {
    id: '7',
    title: 'Логотип для лендинга',
    status: 'done',
    tag: 'дизайн',
    tagColor: 'blue',
    dueDay: null,
    budget: 40000,
  },
  {
    id: '8',
    title: 'Оплата от «Гамма»',
    status: 'done',
    tag: 'финансы',
    tagColor: 'green',
    dueDay: null,
    budget: 210000,
  },
];

export const fmtMoney = (n: number) => n.toLocaleString('ru-RU') + ' ₽';
export const fmtDue = (day: number | null) => (day === null ? '—' : `${day} дек`);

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

export const stripHtml = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
