# Caseflow — MVP платформы кейсов (Double Diamond)

Стек: **Next.js 14 (App Router)**, **TypeScript**, **Tailwind**, **PostgreSQL + Prisma**, **NextAuth (credentials)**, **tRPC**, **Redis**, **Socket.io** (отдельный процесс), **React Flow** (`@xyflow/react`).

## Быстрый старт

1. Поднять БД и Redis:

```bash
docker compose up -d
```

2. Скопировать окружение и задать секреты:

```bash
cp .env.example .env
```

Отредактируйте `DATABASE_URL`, `NEXTAUTH_SECRET`, при необходимости `REDIS_URL`, `NEXT_PUBLIC_SOCKET_URL`.

3. Установить зависимости и применить схему:

```bash
npm install
npx prisma db push
npm run db:seed
```

4. Запуск в разработке (Next.js + Socket/cron-процесс):

```bash
npm run dev
```

- Приложение: http://localhost:3000  
- Socket.io: http://localhost:3001  

## Тестовые пользователи (после seed)

| Email | Пароль | Роль |
|-------|--------|------|
| student1@example.com | password123 | STUDENT |
| student2@example.com | password123 | STUDENT |
| hr@example.com | password123 | HR |
| admin@example.com | password123 | ADMIN |

HR `hr@example.com` привязан к компании с **PRO** и email в `Company.hrEmails` — доступен зелёный список.

## Cron и HR-рассылка

Фоновые задачи (`node-cron`) стартуют в **`src/socket-server.ts`**: штраф за неактивность (00:00 UTC), срез лидерборда и отправка писем (09:00 UTC).  
Для писем можно задать `RESEND_API_KEY`; без ключа письма логируются в консоль.

Дополнительно: `GET /api/cron?secret=CRON_SECRET` — сохранение среза лидерборда (без email), удобно для Vercel Cron.

## REST лидерборд (из ТЗ)

`GET /api/leaderboard?sphere=ridetech&limit=100` — топ из Redis + `skillGraph` по одобренным решениям.

## Структура

- `prisma/schema.prisma` — модели User, Case, Solution, Review, Duel, Transaction, LeaderboardSnapshot, Company, Subscription и др.
- `src/server/routers/*` — tRPC-роутеры (`auth`, `cases`, `solutions`, `review`, `duel`, `leaderboard`, `hr`, `payments`).
- `src/components/DecisionTreeEditor.tsx` — редактор дерева (React Flow).
- `src/socket-server.ts` — WebSocket + cron.

## Монетизация

В `payments` роутере — заглушки checkout; модели `Company.subscriptionTier` и `Subscription` готовы к Stripe / ЮKassa.

## Примечания MVP

- Одобрение решений: процедура `solutions.approve` / `reject` (роль **ADMIN**), начисление баллов и ставок через `Transaction`.
- Лидерборды обновляются в Redis при каждом изменении `totalPoints` через `applyTransaction`.
- Дуэли: таймер и комнаты Socket.io; связь `Duel` ↔ `Solution` можно расширить в схеме при эволюции продукта.
