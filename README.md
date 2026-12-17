# Placeholder Press

Тестовое задание: сайт на **Next.js 16.5 (App Router, TypeScript)**, который берёт данные из
[JSONPlaceholder](https://jsonplaceholder.typicode.com/).

| Страница | URL | Что делает |
| --- | --- | --- |
| Главная | `/` | 12 постов со сниппетами, кнопка **Show More** догружает следующие 12 |
| Пост | `/post-{id}` | Полный текст поста, кнопка перехода к комментариям |
| Комментарии | `/post-{id}-comments` | Список комментариев и форма. Новый комментарий сразу появляется на странице |

Эндпоинты API: `GET /posts`, `GET /posts/{id}`, `GET /posts/{id}/comments`, `POST /posts/{id}/comments`.

## Запуск

### Docker

```bash
docker build -t placeholder-press .
docker run --rm -p 3000:3000 placeholder-press
# или
docker compose up --build
```

Откройте http://localhost:3000. Сборке нужен доступ в интернет: на этапе `next build` страницы
первых 12 постов пререндерятся с данными из JSONPlaceholder.

### Локально

Нужен Node.js 20.9+ (проверено на Node 24).

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build && npm start
npm test           # unit-тесты (vitest)
npm run lint
npm run typecheck
```

Переменные окружения (необязательные) описаны в [.env.example](.env.example).

## Нестандартный роутинг

**Проблема.** В App Router динамический сегмент (`[id]`) должен занимать сегмент пути целиком.
`/post-1` и `/post-1-comments` содержат литерал и параметр внутри **одного** сегмента, поэтому
файлом вида `app/post-[id]/page.tsx` их не описать. Папка `app/[slug]` перехватила бы вообще все
адреса верхнего уровня, а разбирать их пришлось бы вручную.

**Решение.** Страницы лежат по обычным внутренним путям, а [`src/proxy.ts`](src/proxy.ts)
переписывает публичные URL во внутренние. Адрес в браузере при этом не меняется:

```
/post-{id}            ──rewrite──▶  app/posts/[id]/page.tsx
/post-{id}-comments   ──rewrite──▶  app/posts/[id]/comments/page.tsx
```

`proxy.ts` в Next.js 16 называется так вместо `middleware.ts`. Вся логика вынесена в чистую функцию
`resolveRoute` в [`src/lib/routes.ts`](src/lib/routes.ts) и покрыта тестами:

- **Строгий разбор.** Принимаются только канонические положительные целые id. `/post-abc`,
  `/post-0`, `/POST-1` и `/post-1/comments` получают **настоящий HTTP 404** ещё до рендера.
  С Cache Components страница стримится, и `notFound()` внутри неё отдал бы уже 200.
- **Один URL у одной страницы.** `/post-007` → 308 → `/post-7`. Прямой заход на внутренний
  `/posts/7` → 308 → `/post-7`, на сайте нет дублей.
- **Клиентская навигация.** `<Link href="/post-1">` и префетч работают как обычно:
  `NextResponse.rewrite` сам пробрасывает RSC-заголовки.
- **Защита от цикла редиректов.** Если standalone-сервер привязан к конкретному IP (например,
  `HOSTNAME=127.0.0.1`), Next считает rewrite внешним и прогоняет запрос через proxy второй раз,
  уже как `/posts/{id}`. Свой rewrite proxy помечает заголовком, поэтому повторный проход не
  редиректит обратно. Этот случай нашёлся при проверке и закрыт тестом.
- **Все ссылки** строятся через `routes.post(id)` / `routes.comments(id)`. Схема URL описана
  в одном файле.

Альтернатива: `rewrites()` в `next.config.ts` с `source: '/post-:id(\\d+)'`. Она проще, но
сопоставляет пути без учёта регистра, не умеет канонизировать URL и отдавать 404 для мусорных
адресов, а её поведение сложнее покрыть тестами.

Ограничение: id, похожий на настоящий, но отсутствующий в API (`/post-101`), получает «мягкий»
404. Страница not-found стримится с `<meta name="robots" content="noindex">`, но со статусом 200,
потому что proxy не знает, какие посты существуют, а ходить в API из proxy не стоит.

## Что ещё сделано

**Данные и кеширование (Cache Components, Next 16)**

- Чтение API идёт через функции с `'use cache'` + `cacheLife('hours')` + `cacheTag`. Повторные
  рендеры и переходы не ходят во внешний API.
- Partial Prerendering. Шапка главной входит в статический shell, а лента зависит от `?page=N` и
  стримится в `<Suspense>` со скелетоном.
- Страницы первых 12 постов и их комментариев пререндерятся при сборке (`generateStaticParams`).
  Остальные рендерятся при первом запросе и попадают в кеш.
- API-клиент помечен `server-only`, браузер ходит только в наш сервер. Базовый URL API
  настраивается через `JSONPLACEHOLDER_URL`.

**Show More**

- Следующие 12 постов приходят через Server Action и дописываются в список. Номер страницы
  синхронизируется в URL (`?page=3`): ссылкой можно поделиться, а перезагрузка сохранит
  положение. При возврате «назад» загруженные посты остаются.
- Без JS кнопка работает как обычная ссылка на `?page=N+1` (progressive enhancement).
- Итог «Showing 24 of 100» берётся из заголовка `X-Total-Count`. В конце ленты кнопка исчезает.

**Комментарии**

- Форма на `useActionState` + Server Action, валидация на сервере через **zod**, ошибки
  показываются у полей. Работает и без JS.
- JSONPlaceholder принимает POST, но **ничего не сохраняет** и всегда отвечает `id: 501`.
  Поэтому новые комментарии хранятся в состоянии формы с собственным ключом, а повторный GET
  их не вернёт. Пока запрос идёт, видно оптимистичное превью «sending…».
- `postId` привязывается на сервере через `.bind`, подменить его из формы нельзя.
- После отправки поле комментария очищается, имя и email остаются, страница докручивается
  к новому комментарию.

**Прочее**

- `loading.tsx`-скелетоны, `error.tsx` с `retry()`, кастомная 404.
- `generateMetadata` с заголовком поста и canonical на публичный URL, `sitemap.xml` и
  `robots.txt` с публичными адресами.
- Светлая и тёмная тема (`prefers-color-scheme`), адаптивная вёрстка, a11y: skip-link,
  `aria-live`, `aria-invalid`, вся карточка кликабельна через одну ссылку.
- Tailwind CSS v4, сторонних UI-библиотек нет.

**Docker:** многоэтапная сборка, `output: "standalone"`, образ без исходников и devDependencies,
непривилегированный пользователь, `HEALTHCHECK`, кеш npm через BuildKit.

## Структура

```
src/
├── proxy.ts                      # маршрутизация /post-{id}[-comments] → внутренние пути
├── lib/
│   ├── routes.ts                 # схема URL + resolveRoute (чистая функция)
│   ├── api.ts                    # клиент JSONPlaceholder с 'use cache'
│   ├── format.ts, types.ts, site.ts
│   └── *.test.ts
├── app/
│   ├── page.tsx                  # главная (/)
│   ├── actions.ts                # Server Action: loadMorePosts
│   ├── posts/[id]/page.tsx       # пост (публично: /post-{id})
│   ├── posts/[id]/comments/      # комментарии (публично: /post-{id}-comments) + addComment
│   ├── not-found.tsx, error.tsx, sitemap.ts, robots.ts
└── components/                   # PostCard, PostFeed, CommentThread, CommentItem…
```
