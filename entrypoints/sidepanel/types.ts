export type Status = 'new' | 'doing' | 'done';
export type TagColor = 'blue' | 'green' | 'orange' | 'purple' | 'red';
export type View = 'kanban' | 'list' | 'table' | 'gantt' | 'calendar' | 'notes';
export type AttachmentKind = 'image' | 'link' | 'media';

export interface Attachment {
  id: string;
  kind: AttachmentKind;
  name: string;
  /** data URL для загруженных файлов, https:// для ссылок */
  src: string;
}

export interface Space {
  id: string;
  name: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  status: Status;
  /** Пространство, которому принадлежит задача */
  spaceId: string;
  tag: string;
  tagColor: TagColor;
  /** Дата дедлайна в декабре 2026 (день месяца), null — без срока */
  dueDay: number | null;
  /** Бюджет в рублях, null — не задан */
  budget: number | null;
  overdue?: boolean;
  attachments?: Attachment[];
  /** Позиция на диаграмме Ганта: день начала и длительность (в днях) */
  gantt?: { start: number; length: number };
  /** HTML-описание для TipTap */
  description?: string;
}

export interface Note {
  id: string;
  title: string;
  /** HTML-содержимое (TipTap) */
  content: string;
  updatedAt: string;
}
