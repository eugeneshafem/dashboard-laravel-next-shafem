// STUB: pages of the shop until the Laravel API is ready. The home page and «Доставка та оплата» are filled in as in the design.
import { seo, byLanguage } from '@/lib/productForm';
import type { PageButton, PageForm, ShopPage } from '@/types/pages';

const ADMIN = 'Shafem admin';
const IHOR = 'Ігор Дяченко';

const page = (
  id: string,
  slug: string,
  name: ShopPage['name'],
  changedAt: string,
  changedBy: string,
  state?: 'off' | 'draft',
): ShopPage => ({
  id,
  name,
  slug,
  template: slug ? 'page' : 'home',
  isActive: !state,
  isDraft: state === 'draft',
  changedAt,
  changedBy,
});

const names = (uk: string, ru: string, en?: string) => ({ uk, ru, en });

export const PAGES: ShopPage[] = [
  page('home', '', names('Головна', 'Главная'), '2026-12-24T16:48', ADMIN),
  page('about', 'pro-kompaniyu', names('Про компанію', 'О компании', 'About us'), '2026-12-18T12:30', IHOR),
  page('delivery', 'dostavka-ta-oplata', names('Доставка та оплата', 'Доставка и оплата'), '2026-12-15T09:15', ADMIN),
  page('returns', 'povernennya', names('Повернення та обмін', 'Возврат и обмен', 'Returns'), '2026-12-15T09:02', ADMIN),
  page('warranty', 'garantiya', names('Гарантія', 'Гарантия'), '2026-12-02T14:20', IHOR),
  page('wholesale', 'opt', names('Оптовим покупцям', 'Оптовым покупателям'), '2026-11-27T10:05', ADMIN, 'draft'),
  page('contacts', 'kontakty', names('Контакти', 'Контакты', 'Contacts'), '2026-11-20T15:40', IHOR),
  page('privacy', 'polityka', names('Політика конфіденційності', 'Политика конфиденциальности', 'Privacy policy'), '2026-11-12T11:35', ADMIN),
  page('offer', 'oferta', names('Договір оферти', 'Договор оферты', 'Offer agreement'), '2026-11-12T11:10', ADMIN),
  page('vacancies', 'vakansiyi', names('Вакансії', 'Вакансии'), '2026-11-05T13:25', IHOR, 'off'),
]; // prettier-ignore

/** Ukrainian and Russian; the English translation is not ready yet, as in the design. */
const text = (uk: string, ru = '') => ({ uk, ru, en: '' });
const html = (uk: string, ru = '') => text(`<p>${uk}</p>`, ru && `<p>${ru}</p>`);
const GAP = '</p><p><br></p><p>';

const button = (id: string, uk: string, ru: string, path: string, isNewTab = false): PageButton => ({
  id,
  text: text(uk, ru),
  url: text(`https://example.com/ua/${path}/`, `https://example.com/ru/${path}/`),
  isNewTab,
});

const PHOTO = '/images/pages';

export const PAGE_DETAILS: Partial<Record<string, Partial<PageForm>>> = {
  home: {
    slides: [
      {
        id: 'sale',
        photo: `${PHOTO}/dark-bathroom.webp`,
        title: text('Душові кабіни зі знижкою до 15 %', 'Душевые кабины со скидкой до 15 %'),
        text: html(
          'Діє до 31 січня на кабіни та двері. Доставка по всій Україні.',
          'Действует до 31 января на кабины и двери. Доставка по всей Украине.',
        ),
        buttons: [
          button('catalog', 'Перейти до каталогу', 'Перейти в каталог', 'dushovi-kabiny'),
          button('delivery', 'Умови доставки', 'Условия доставки', 'dostavka-ta-oplata', true),
        ],
      },
      {
        id: 'delivery',
        photo: `${PHOTO}/showroom.webp`,
        title: text('Безкоштовна доставка від 10 000 ₴', 'Бесплатная доставка от 10 000 ₴'),
        text: byLanguage(''),
        buttons: [],
      },
    ],
    advantages: {
      title: text('Чому обирають нас', 'Почему выбирают нас'),
      items: [
        {
          id: 'delivery',
          icon: `${PHOTO}/delivery.svg`,
          title: text('Доставка по Україні', 'Доставка по Украине'),
          text: text('Новою поштою до відділення або за адресою', 'Новой почтой до отделения или по адресу'),
        },
        {
          id: 'warranty',
          icon: `${PHOTO}/warranty.svg`,
          title: text('Гарантія 24 місяці', 'Гарантия 24 месяца'),
          text: text('На всі кабіни та двері', 'На все кабины и двери'),
        },
        {
          id: 'installation',
          icon: `${PHOTO}/installation.svg`,
          title: text('Допомога з монтажем', 'Помощь с монтажом'),
          text: text('Підкажемо майстра у вашому місті', 'Подскажем мастера в вашем городе'),
        },
        {
          id: 'reviews',
          icon: `${PHOTO}/reviews.svg`,
          title: text('Понад 1 200 відгуків', 'Более 1 200 отзывов'),
          text: text('Від справжніх покупців', 'От настоящих покупателей'),
        },
      ],
    },
    products: {
      title: text('Популярні товари', 'Популярные товары'),
      ids: ['AQ-3007', 'AQ-4040', 'AQ-4031'],
      buttons: [button('all', 'Усі товари', 'Все товары', 'katalog')],
    },
    about: {
      title: text('Магазин душових кабін з 2012 року', 'Магазин душевых кабин с 2012 года'),
      text: html(
        `Продаємо душові кабіни, двері, піддони та змішувачі. Допомагаємо вибрати розмір і скло, привозимо по всій Україні.${GAP}У шоурумі в Києві можна подивитися моделі наживо.`,
        `Продаём душевые кабины, двери, поддоны и смесители. Помогаем выбрать размер и стекло, привозим по всей Украине.${GAP}В шоуруме в Киеве можно посмотреть модели вживую.`,
      ),
      photos: [`${PHOTO}/showroom.webp`, '/images/blog/small-bathroom.webp', `${PHOTO}/dark-bathroom.webp`],
      video: 'https://www.youtube.com/watch?v=example',
      buttons: [button('about', 'Детальніше про нас', 'Подробнее о нас', 'pro-kompaniyu')],
    },
    faq: {
      title: text('Часті питання', 'Частые вопросы'),
      items: [
        {
          id: 'size',
          question: text('Як вибрати розмір кабіни?', 'Как выбрать размер кабины?'),
          answer: html(
            'Виміряйте місце у трьох точках: внизу, посередині та вгорі. Візьміть найменше число і відніміть 2 см.',
            'Измерьте место в трёх точках: внизу, посередине и вверху. Возьмите наименьшее число и отнимите 2 см.',
          ),
        },
        {
          id: 'installation',
          question: text('Чи допомагаєте з монтажем?', 'Помогаете ли с монтажом?'),
          answer: byLanguage(''),
        },
        {
          id: 'warranty',
          question: text('Яка гарантія на кабіни?', 'Какая гарантия на кабины?'),
          answer: byLanguage(''),
        },
        {
          id: 'parts',
          question: text('Чи можна оплатити частинами?', 'Можно ли оплатить частями?'),
          answer: byLanguage(''),
        },
      ],
    },
    seoTitle: { ...byLanguage(seo(['h1', 'site'])), uk: seo(['h1', 'site'], 'душові кабіни в Україні') },
    seoText: html(
      `Душові кабіни, двері, піддони та змішувачі з доставкою по Україні.${GAP}Оберіть готову кабіну або зберіть комплект під свій розмір.`,
      `Душевые кабины, двери, поддоны и смесители с доставкой по Украине.${GAP}Выберите готовую кабину или соберите комплект под свой размер.`,
    ),
  },
  delivery: {
    text: html(
      `Відправляємо замовлення Новою поштою щодня, крім неділі.${GAP}Доставка<br>До відділення, поштомата або за адресою. Від 10 000 ₴ безкоштовно.${GAP}Оплата<br>Карткою на сайті, частинами або під час отримання.`,
      `Отправляем заказы Новой почтой каждый день, кроме воскресенья.${GAP}Доставка<br>В отделение, почтомат или по адресу. От 10 000 ₴ бесплатно.${GAP}Оплата<br>Картой на сайте, частями или при получении.`,
    ),
    buttons: [button('catalog', 'Перейти до каталогу', 'Перейти в каталог', 'katalog')],
    faq: {
      title: text('Питання про доставку', 'Вопросы о доставке'),
      items: [
        {
          id: 'price',
          question: text('Скільки коштує доставка?', 'Сколько стоит доставка?'),
          answer: html(
            'За тарифами Нової пошти. Від 10 000 ₴ доставка безкоштовна.',
            'По тарифам Новой почты. От 10 000 ₴ доставка бесплатная.',
          ),
        },
        {
          id: 'pickup',
          question: text('Чи можна забрати самому?', 'Можно ли забрать самому?'),
          answer: byLanguage(''),
        },
        {
          id: 'time',
          question: text('Коли відправите замовлення?', 'Когда отправите заказ?'),
          answer: byLanguage(''),
        },
        {
          id: 'parts',
          question: text('Як оплатити частинами?', 'Как оплатить частями?'),
          answer: byLanguage(''),
        },
      ],
    },
  },
};
