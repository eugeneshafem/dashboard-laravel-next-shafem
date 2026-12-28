# E-commerce, адмін-панель v 2.0

Админ-панель интернет-магазина. Next.js 16 (App Router) + TypeScript + Tailwind CSS 3. Бэкенд на Laravel подключается позже, сейчас данные временные.

Сайт: https://dashboard-laravel-next-shafem.vercel.app (закрыт от поисковиков).

## Как запустить и проверить

| Что                                 | Команда                                                              |
| ----------------------------------- | -------------------------------------------------------------------- |
| Поставить зависимости (один раз)    | `npm install`                                                        |
| Запустить для разработки            | `npm run dev` → http://localhost:3000                                |
| Собрать                             | `npm run build`                                                      |
| Проверить всё                       | `npm run check` (нужен `npx playwright install chromium webkit`)     |

## Структура

```
app/                 страницы, layout.tsx, globals.css, loading, error, not-found
components/layout/   меню, шапка, мобильная шапка
components/ui/       общие компоненты
components/icons/    SVG-иконки из макета
components/sections/ части страниц по разделам
config/menu.ts       пункты меню и адреса
config/settings.ts   настройки (тайминги, брейкпоинты)
config/texts.ts      общие тексты интерфейса
hooks/               состояние в адресе, выбор строк
lib/                 утилиты, шрифт; lib/api — функции доступа к данным
data/                временные данные (STUB)
types/               типы
tailwind.config.ts   цвета, размеры, тени
```

## Страницы

Адреса всех пунктов — в `config/menu.ts`. Разделы делаются по очереди, несделанные страницы показывают заголовок (`SectionStub`). `/` ведёт на `/orders`. `/ui-kit` — витрина общих компонентов для проверки, в меню её нет.

### Замовлення

| Адрес | Страница | Компоненты |
| --- | --- | --- |
| `/orders` | список заказов | `sections/orders` |
| `/orders/[id]` | заказ: просмотр и редактирование на одной странице | `sections/order` |
| `/orders/new` | заглушка: в макете страницы нет | `SectionStub` |
| `/orders/ttn-batches`, `/orders/ttn-batches/[id]` | пакеты ТТН и пакет | `sections/batches` |
| `/orders/statuses`, `/orders/statuses/[id]`, `/orders/statuses/new` | статусы, вкладка в адресе `?kind=payment`, `?kind=ttn` | `sections/statuses` |
| `/orders/notifications` | получатели уведомлений | `sections/notifications` |

### Заявки з форм

| Адрес | Страница | Компоненты |
| --- | --- | --- |
| `/requests` | список заявок | `sections/requests` |
| `/requests/[id]` | заявка: данные формы, статус, комментарии | `sections/requests`, `sections/comments` |
| `/requests/notifications` | получатели уведомлений | `sections/notifications` |

Данные: `data/requests.ts`: 13 заявок из макета, остальные 35 повторяют их с другими номерами и датами. Статусы заявок — `lib/requestOptions.ts`, менеджер их не меняет.

### Товари

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/products` | список товаров: фильтры, массовые действия, копия | `sections/products` |
| `/products/AQ-1042` | товар: тексты, цены, характеристики, опции, фото, SEO | `sections/products/ProductEditor.tsx` |
| `/products/categories` | дерево категорий: порядок, вложенность, быстрое добавление | `sections/categories/CategoriesBoard.tsx`, `hooks/useTreeDrag.ts` |
| `/products/categories/cabins` | категория: тексты, SEO, фото | `sections/categories/CategoryEditor.tsx` |
| `/products/attributes`, `/products/options`, `/products/brands` | списки: порядок, копии, удаление, фильтры | `sections/catalog/RecordsList.tsx` |
| `/products/attributes/glass-thickness` | характеристика: тип, значения, где показывать | `sections/attributes/AttributeEditor.tsx` |
| `/products/options/profile-color` | опция: вид на сайте, значения с цветами | `sections/options/OptionEditor.tsx` |
| `/products/brands/aqualine` | бренд: описание, SEO, логотип | `sections/brands/BrandEditor.tsx` |
| `/products/filters` | фильтры каталога и синхронизация | `sections/filters/FiltersTable.tsx` |
| `/products/reviews` | отзывы: раскрытие строки, смена статуса, фильтр по оценке и дате | `sections/reviews/ReviewsTable.tsx` |
| `/products/reviews/208`, `/products/reviews/new` | отзыв: оценка, фото, ответ магазина; новый отзыв с поиском товара | `sections/reviews/ReviewEditor.tsx` |
| `/products/import-export`, `?tab=journal` | выгрузка и загрузка Excel (пока заглушка), журнал | `sections/import` |
| `/products/new`, `/products/new?copy=AQ-1042` | новый товар и копия | та же форма |

Данные: `data/catalog.ts` (10 товаров из макета, остальные 179 созданы так, чтобы совпали числа в фильтре категорий) и `data/categories.ts`. Дерево категорий читает `lib/categoryTree.ts`, список с галочками — `sections/categories/CategoryPicker.tsx`. Страница товара: `data/product-form.ts` (полностью заполнен AQ-1042), `data/attributes.ts` (характеристики и опции), сборка формы — `lib/productForm.ts`. Рамка страниц категории, характеристики, опции и бренда (языки, копия, удаление, сохранение) — `sections/catalog/RecordPage.tsx`, состояние формы — `hooks/useRecordForm.ts`.

### Покупці

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/customers` | список: поиск, период регистрации, сортировка, смена группы у одного и у выбранных | `sections/customers/CustomersTable.tsx` |
| `/customers/28`, `/customers/new` | покупатель: данные, адрес, группа, пароль, заказы; новый покупатель | `sections/customers/CustomerEditor.tsx`, `CustomerOrders.tsx` |

Данные: `data/customers.ts` — 12 покупателей из макета, остальные 236 созданы, чтобы совпали числа во вкладках. Старые заказы покупателей созданы там же, их страницы собирает `lib/api/orders.ts` (`pastOrder`, при подключении API удалить).

### Маркетинг

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/promo-codes` | промокоды: вкладки, поиск, группа, включение прямо в списке | `sections/promo-codes/PromoCodesTable.tsx` |
| `/promo-codes/WINTER10`, `/promo-codes/new` | промокод: скидка, условия, группы, использование; новый с кнопкой «Згенерувати» | `sections/promo-codes/PromoCodeEditor.tsx` |
| `/newsletter` | подписчики: поиск, период, удаление, выгрузка (пока заглушка) | `sections/newsletter` |

Данные: `data/promo-codes.ts`, `data/newsletter.ts` (12 подписчиков из макета, остальные созданы, чтобы совпало число 1284). Два поля дат с общим календарём — `ui/DateRangeFields.tsx`.

### Блог

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/blog` | статьи: вкладки, поиск, тег, автор, период, копии, удаление | `sections/blog/PostsTable.tsx` |
| `/blog/23`, `/blog/new` | статья: тексты на трёх языках, SEO, автор, дата, теги, обложка, история; новая и копия (`?copy=23`) | `sections/blog/PostEditor.tsx` |
| `/blog/tags` | теги: порядок перетягиванием, быстрое добавление | `sections/blog/TagsBoard.tsx`, `TagRow.tsx` |
| `/blog/tags/choice` | тег: название, адрес, SEO, статус | `sections/blog/TagEditor.tsx` |

Данные: `data/blog.ts` (10 статей из макета, остальные 14 созданы, чтобы совпали числа во вкладках; полностью заполнена статья 23). Статья с датой в будущем показывается как «Запланована». Форма добавления рядом со списком (карточка на ПК, панель снизу на телефоне) — `ui/AddPanel.tsx`, вкладки «Усі / Увімкнені / Вимкнені / Чернетки» с числами — `stateTabs` в `lib/catalogRecord.ts`.

### Сторінки

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/pages` | страницы магазина: вкладки, поиск по названию и адресу, копии, удаление | `sections/pages/PagesTable.tsx` |
| `/pages/home` | «Головна»: вкладки `?tab=banner`, `advantages`, `products`, `about`, `faq`, `seo` | `sections/pages/PageEditor.tsx`, по файлу на вкладку: `BannerCard`, `AdvantagesCard`, `ProductsCard`, `AboutCard`, `QuestionsCard` |
| `/pages/delivery`, `/pages/new` | обычная страница: вкладки «Основне», «Питання та відповіді», «SEO»; новая и копия (`?copy=delivery`) | `sections/pages/PageEditor.tsx` |

Данные: `data/pages.ts` (заполнены «Головна» и «Доставка та оплата»). «Головну» нельзя выключить, удалить и выбрать галочкой, её адрес не меняется (`HOME_ID` в `lib/pageForm.ts`). Общие части: раскрывающиеся блоки с перетягиванием — `ui/SortableBlocks.tsx`, несколько фото с кнопками — `ui/PhotoTiles.tsx`, кнопки со ссылками — `sections/pages/ButtonsField.tsx`, выбор товаров (он же в «Супутніх товарах») — `sections/products/ProductPicker.tsx`.

### Статистика

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/statistics` | плашки за сегодня, график заработка, статусы, таблица по дням, лучшие товары; период `?period=30`, `?period=all` или `?from=…&to=…`, без периода — 7 дней | `sections/statistics/StatisticsBoard.tsx`, по файлу на блок |

Данные: `data/statistics.ts` — 30 дней, последний всегда сегодняшний; суммы и средний чек считает `lib/statistics.ts` (отменённые заказы в средний чек не входят). График свой, без библиотек: до 7 дней суммы написаны над столбцами, больше — подсказка при наведении.

### Загальні налаштування

| Адрес | Что это | Где код |
| --- | --- | --- |
| `/settings` | «Контактна інформація»: магазин, телефоны, e-mail, соцсети, график | `sections/settings/ContactsTab.tsx` |
| `/settings?tab=offices` | «Офіси» | `sections/settings/OfficesTab.tsx` |
| `/settings?tab=integrations` | «Інтеграції»: сервисы с ключами | `sections/settings/IntegrationsTab.tsx` |
| `/settings?tab=seo` | «SEO»: шаблоны с тегами | `sections/settings/SeoTab.tsx` |
| `/settings?tab=redirects` | «Редиректи», поиск `?q=` | `sections/settings/RedirectsTab.tsx` |

Все вкладки — одна форма (`SettingsEditor.tsx`): «Зберегти» проверяет и сохраняет их вместе, при ошибке открывает нужную вкладку. Проверки и новые строки — `lib/settingsForm.ts`, данные — `data/settings.ts`. Шаблон SEO хранится строкой с тегами в скобках: `{h1} купити в Україні {site}`, поле — `ui/TagTextField.tsx`. Строки с перетягиванием — `ui/SortableRows.tsx`. «Ключ не підходить» пока показывается для ключа короче 10 знаков, проверять должен сервер; сохранённые секретные ключи сервер в браузер не отдаёт.

### Данные раздела «Замовлення»

Данные: `data/orders.ts`, `batches.ts`, `statuses.ts`, `products.ts`, `delivery.ts`, `notifications.ts`; доступ только через `lib/api/*`. Все изменения живут до перезагрузки страницы.

## Брейкпоинты

`lg` 1000px — граница мобильной версии и ПК. От 1000 до 1459px меню узкое, от 1460px широкое; выбор кнопкой запоминается в браузере.

## Компоненты

| Компонент                                                  | Для чего                                         |
| ---------------------------------------------------------- | ------------------------------------------------ |
| `Button`, `IconButton`                                     | кнопки и ссылки-кнопки, загрузка, варианты       |
| `TextField`, `TextArea`, `Select`, `DateField`             | поля с подписью и ошибкой                        |
| `Checkbox`, `Toggle`, `Switch`, `LanguageTabs`             | переключатели                                    |
| `DataTable`, `MobileCard`, `Pagination`                    | таблица, карточка на телефоне, страницы          |
| `SearchField`, `FilterSelect`, `PeriodFilter`, `UrlTabs`   | поиск, фильтры, период, вкладки                  |
| `FilterChips`, `SelectionActions`, `ActionMenu`            | выбранные фильтры и массовые действия            |
| `Badge`, `StatusSelect`, `TranslationBadges`, `Tag`        | статусы и метки                                  |
| `ConfirmModal`, `BottomSheet`, `ToastProvider`, `Tooltip`  | окна, мобильная панель, сообщения, подсказки     |
| `Card`, `DataRows`, `StatCard`, `PhotoField`, `RichEditor`, `SeoTagField` | страница редактирования           |
| `PageHead`, `Breadcrumbs`, `EmptyState`, `TableSkeleton`   | заголовок, крошки, пусто, загрузка               |
| `RecordHead`, `EditHead`, `BottomBar`, `SelectionBar` | верх страницы записи, кнопки внизу телефона |
| `PickerField`, `PickerSheet` | список с поиском, несколькими значениями и добавлением нового |
| `DragHandle` + `hooks/useDragSort.ts` | порядок строк: мышь, палец, стрелки |
| `StickyBar`, `PhotoGallery` | закреплённая шапка страницы, несколько фото |
| `PhoneLink`, `PageLink`, `CommentMark` | телефон, адрес страницы сайта, метка «є коментар» |
| `ColorField`, `Stepper`, `CopyButton`, `ColumnsMenu`, `StateBadge` | цвет, количество, копирование, колонки таблицы, состояние |

## Для бэкенда

- Точки подключения — поиск `BACKEND:`; временные данные — `STUB:` и папка `data/`.
- Переменных окружения пока нет.

## Решения заказчика

- Вкладки, сортировка, фильтры и страницы списков переключаются сразу, без запроса на сервер (`ui/UrlLink.tsx`, `hooks/useUrlState.ts`).
- Чекбоксы: курсор-рука и увеличенная зона нажатия, в таблицах нажимается вся ячейка (`ui/Checkbox.tsx`).
- Коммит и push в `main` делаются сразу после каждой готовой страницы.
- Боковое меню: фон чёрный, названия групп песочные (`#C69D67`), пункты мягкие белые, активные 2 и 3 уровень зелёные; плашка только у 2 уровня (в макете меню серое). Цвета — `nav` в `tailwind.config.ts`.
- Масштабирование страницы на телефоне запрещено (`user-scalable=no`), `viewport` в `app/layout.tsx`.
- Телефон покупателя везде ссылка `tel:`, при наведении зелёный (`PhoneLink`).
- Пункты меню с вложенными страницами по нажатию раскрываются и скрываются, на ПК и на телефоне; в раздел ведёт первая вложенная ссылка. В узком меню (только иконки) иконка сразу открывает раздел.
- Группы меню («Магазин», «Маркетинг» и другие) не сворачиваются, стрелок у них нет.
- Кнопка мобильного меню крупнее макета.
- Промокод: у полей «Розмір знижки» (тип «Сума») и «Мінімальна сума замовлення» нет знака ₴, тип называется просто «Сума» (в макете «Сума, ₴»).
- Ссылка «назад» везде называется «Повернутися назад», на ПК и на телефоне (в макете — название раздела).

## Деплой

Push в `main` → Vercel собирает `next build`; тип проекта задаёт `vercel.json`.

## История изменений

- **28.12** — раздел «Заявки з форм»: список, заявка, уведомления.
- **28.12** — «Товари»: список товаров, страница товара, категории, характеристики, опции, фильтры, бренды, отзывы, импорт и экспорт.
- **28.12** — раздел «Замовлення»: список, заказ, пакеты ТТН, статусы, уведомления.
- **28.12** — основа: тема, общие компоненты, шапка, меню, адреса всех страниц.

## Известные ограничения

- Изменения живут до перезагрузки страницы. Новая категория или копия видна в списке, но своей страницы не имеет, пока нет сервера.
- Экрана входа в макете нет, кнопка «Вийти» пока ничего не делает.
- Тексты страниц «не найдено» и «ошибка» придуманы: в макете их нет.
- «Нове замовлення»: в макете страницы нет, стоит заглушка.
- Файлы (наклейки, реестр, Excel) не скачиваются, повтор пакета ТТН имитируется: нужен сервер.
- Промокоды не проверяются: любой код даёт ошибку «Промокод не знайдено».
- Несуществующая запись показывает страницу «не найдено», но с кодом 200: Next.js отдаёт ответ потоком из-за `loading.tsx`.
- В редакторе текста окна для ссылки, картинки и видео простые, по адресу: в макете их вид не показан.
