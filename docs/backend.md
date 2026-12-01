# Бэкенд Sidepanel CRM — проект решения

Дата: 2026-12-01. Статус: черновик на утверждение.

## Выбор стека

**Рекомендация: Supabase** (Postgres + Auth + Realtime + Storage).

Почему он, а не альтернативы:

| Критерий | Supabase | Firebase | Свой Node + Postgres |
|---|---|---|---|
| Авторизация (email/Google) | из коробки | из коробки | писать самим |
| Синхронизация между устройствами | Realtime-подписки | Realtime из коробки | писать WebSocket |
| Хранение медиафайлов (вложения) | Supabase Storage | Cloud Storage | писать самим |
| Модель данных | SQL, отношения, RLS | NoSQL, обходы для запросов | SQL |
| Бесплатный тариф | щедрый | щедрый | хостинг за деньги |
| Код на сервере | почти не нужен | почти не нужен | весь наш |

Supabase закрывает всю дорожную карту одним сервисом: авторизацию, синхронизацию и вложения.

## Схема данных

Модели уже описаны в `entrypoints/sidepanel/types.ts` (Task, Note) — таблицы повторяют их.

### `tasks`

| Колонка | Тип | Комментарий |
|---|---|---|
| id | uuid pk | генерируется на клиенте или сервере |
| user_id | uuid → auth.users | владелец (RLS) |
| title | text | |
| status | text | `new` / `doing` / `done` |
| tag | text | название тега |
| tag_color | text | `blue` / `green` / `orange` / `purple` / `red` |
| due_date | date null | дедлайн |
| budget | numeric null | бюджет в рублях |
| overdue | boolean | вычисляется на клиенте, можно хранить |
| attachments | jsonb | массив вложений: тип, url/path, имя |
| gantt | jsonb null | `{ start, length }` |
| description | text | HTML из TipTap |
| created_at / updated_at | timestamptz | для синхронизации (last-write-wins) |

### `notes`

| Колонка | Тип | Комментарий |
|---|---|---|
| id | uuid pk | |
| user_id | uuid → auth.users | владелец (RLS) |
| title | text | |
| content | text | HTML из TipTap |
| created_at / updated_at | timestamptz | |

Row Level Security: пользователь читает и пишет только свои строки (`user_id = auth.uid()`).

## Синхронизация

1. **Локальный кэш** — `chrome.storage.local` (уже сделано, 2026-12-01): панель работает мгновенно и офлайн.
2. **Фоновая запись** — каждое изменение из панели идёт в Supabase (upsert по `id`).
3. **Realtime-подписка** — изменения с других устройств прилетают в панель и дашборд автоматически.
4. Конфликты: last-write-wins по `updated_at` (для личной CRM достаточно).

## Вложения

Файлы — в Supabase Storage (бакет `attachments`, путь `{user_id}/{task_id}/{filename}`), в `tasks.attachments` — метаданные. Картинки показываем по подписанным URL.

## План внедрения (следующие сессии)

1. Создать проект Supabase, таблицы, RLS-политики.
2. Экран входа в панели (email + magic link или Google).
3. Клиент `@supabase/supabase-js` в `storage.ts`: заменить локальные load/save на гибрид (кэш + запись на сервер).
4. Realtime-подписка на `tasks` и `notes`.
5. Загрузка вложений в Storage из `TaskSheet`.
