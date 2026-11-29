# АРЗУ — сайт ТОО «Та-Мак»

React, TypeScript, Vite, Tailwind CSS и shadcn/ui. Сайт собирается в статические страницы на русском и казахском языках. Форма отправляет JSON в Vercel Node-функцию `/api/lead`, которая параллельно уведомляет по почте через Resend и в Telegram. Supabase и Lovable Cloud для работы сайта не нужны.

## Локальная работа

Требуется Node.js 22.18+ или 24+.

```sh
npm ci
npm run dev
```

`npm run dev` запускает frontend Vite. Для работы frontend и `/api/lead` на одном локальном адресе используйте актуальный [Vercel CLI](https://vercel.com/docs/cli/dev#local) из корня репозитория:

```sh
cp .env.example .env.local
npx vercel dev --local --listen 3000
```

Для реальных тестовых уведомлений заполните пять серверных значений в `.env.local`: `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`. Не добавляйте секреты в Git и не используйте префикс `VITE_`. Пустые значения не включают доставку; автоматические тесты обходятся без настоящих ключей и внешних запросов.

До мержа PR задайте все пять переменных — `RESEND_API_KEY`, `LEAD_TO_EMAIL`, `LEAD_FROM_EMAIL`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` — **и для Preview, и для Production** в Vercel → Settings → Environment Variables. Без настроек Production оба канала будут недоступны и форма на `arzu.com.kz` ответит `502`. Реальную доставку сначала проверяет владелец на Preview; merge разрешён только после его подтверждения.

Удалите прежние `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` и `VITE_SUPABASE_PROJECT_ID` **во всех окружениях: Development, Preview и Production**, включая отдельные настройки веток. После изменения переменных нужен новый deployment. Сам Lovable Cloud этим кодом не отключается; его старые данные владелец проверяет и сохраняет отдельно.

## Проверки и сборка

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run test:site
npm run preview
```

`typecheck` проверяет frontend, API и общий валидатор. `npm test` использует `node --import tsx --test`, подменяет `fetch` для Resend и Telegram и не отправляет реальные уведомления. Серверные исходники импортируют соседние модули с расширением `.js`: TypeScript NodeNext и `tsx` находят соответствующие `.ts`, а готовая функция работает без TS-загрузчика и переписывания расширений. Отдельный тест компилирует API и проверяет GET → `405 {"ok":false}` в обычном Node без `tsx`. Перечисленные команды следует выполнять перед PR.

`dist/` содержит локализованные HTML-страницы, страницу 404, карту сайта и CSV ассортимента без цен. `dist-ssr/` используется только во время сборки. `npm run preview` показывает статический frontend и не запускает серверную функцию. На Vercel публикуется репозиторий с корневой папкой `api/`, а не только содержимое `dist/`.

Основные адреса: `/`, `/products/`, `/products/zhaima-300/`, `/recipes/`, `/recipes/beshbarmak/`, `/business/`. Казахская версия использует префикс `/kk/`. Контакты находятся в `src/config/contact.ts`, продукция и рецепты — в `src/data/`.

## Публикация и источники

- [Включение формы, серверные настройки и проверка доставки](docs/contact-form-setup.md).
- [Порядок публикации, Preview и маршрутизация Vercel](docs/deployment.md).
- [Проверенные сведения о продукции, наградах и документах](docs/content-sources.md).
- [Генерация адаптивных изображений и сравнение размеров файлов](docs/image-optimization.md).

Сначала задаются переменные окружения для Preview и проверяется реальная доставка на Preview-ссылке PR. Публикация в `main` и production выполняется после отдельного подтверждения владельца. Успех API означает, что хотя бы один провайдер принял уведомление, а не гарантирует попадание письма во входящие.
