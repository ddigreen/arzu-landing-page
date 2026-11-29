# АРЗУ — сайт ТОО «Та-Мак»

React, TypeScript, Vite, Tailwind CSS и shadcn/ui. Сайт собирается в статические страницы на русском и казахском языках. Серверная функция Supabase принимает обращения и отправляет уведомления через Resend.

## Локальная работа

Требуется Node.js 22.18+ или 24+.

```sh
npm ci
npm run dev
```

Публичные настройки Supabase задаются в переменных `VITE_SUPABASE_URL` и `VITE_SUPABASE_PUBLISHABLE_KEY`. Серверные ключи нельзя помещать в переменные `VITE_*` или Git. Для тестовых отправок использовать локальный backend.

## Проверки и сборка

```sh
npm run typecheck
npm run lint
npm test
deno check --node-modules-dir=none supabase/functions/contact-request/index.ts
npm run build
npm run test:site
npm run preview
```

`dist/` содержит 38 страниц, страницу 404, карту сайта и CSV ассортимента без цен. `dist-ssr/` используется только во время сборки. GitHub Actions запускает проверки и сохраняет `dist/` как артефакт.

Основные адреса: `/`, `/products/`, `/products/zhaima-300/`, `/recipes/`, `/recipes/beshbarmak/`, `/business/`. Казахская версия использует префикс `/kk/`. Контакты находятся в `src/config/contact.ts`, продукция и рецепты — в `src/data/`.

## Публикация и источники

- [Включение формы, серверные настройки и проверка доставки](docs/contact-form-setup.md).
- [Порядок публикации и маршрутизация статического хостинга](docs/deployment.md).
- [Проверенные сведения о продукции, наградах и документах](docs/content-sources.md).
- [Генерация адаптивных изображений и сравнение размеров файлов](docs/image-optimization.md).

Наличие исходного кода функции не означает, что приём заявок включён на действующем сайте. Сначала применяются серверная миграция, секреты и функция, проверяется доставка письма, затем публикуется frontend.
