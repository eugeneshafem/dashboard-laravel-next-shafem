// STUB: articles and tags until the Laravel API is ready. The first ten articles are from the design.
import type { Post, PostForm, PostTag, TagForm } from '@/types/blog';
import type { Author } from '@/types/history';

export const AUTHORS: Author[] = [
  { name: 'Shafem admin', gender: 'male' },
  { name: 'Марія Гнатюк', gender: 'female' },
  { name: 'Ігор Дяченко', gender: 'male' },
];

const tag = (id: string, uk: string, ru: string, en?: string): PostTag => ({
  id,
  name: { uk, ru, en },
  isActive: true,
  isDraft: false,
});

export const TAGS: PostTag[] = [
  tag('renovation', 'Ремонт ванної', 'Ремонт ванной', 'Bathroom renovation'),
  tag('planning', 'Планування', 'Планировка', 'Planning'),
  tag('small-bathroom', 'Маленька ванна', 'Маленькая ванная'),
  { ...tag('combined', 'Суміщений санвузол', 'Совмещённый санузел'), isActive: false, isDraft: true },
  tag('installation', 'Монтаж', 'Монтаж', 'Installation'),
  tag('materials', 'Матеріали', 'Материалы', 'Materials'),
  tag('choice', 'Вибір сантехніки', 'Выбор сантехники', 'Choosing plumbing'),
  tag('cabins', 'Кабіни та двері', 'Кабины и двери'),
  { id: 'baths', name: { uk: 'Ванни' }, isActive: false, isDraft: false },
  tag('care', 'Догляд', 'Уход', 'Care'),
  tag('design', 'Дизайн', 'Дизайн', 'Design'),
  tag('colors', 'Кольори', 'Цвета', 'Colours'),
  tag('lighting', 'Освітлення', 'Освещение'),
  tag('news', 'Новини', 'Новости', 'News'),
];

export const TAG_DETAILS: Partial<Record<string, Partial<TagForm>>> = {
  choice: { slug: 'vybir-santehniky' },
};

const PHOTO = '/images/blog';
const ADMIN = 'Shafem admin';
const MARIIA = 'Марія Гнатюк';
const IHOR = 'Ігор Дяченко';

type Row = [
  photo: string,
  name: PostTag['name'],
  tags: string[],
  author: string,
  publishedAt: string,
  state?: 'off' | 'draft',
];

const names = (uk: string, ru: string, en?: string) => ({ uk, ru, en });

const ROWS: Row[] = [
  ['green-tile', names('Новорічні ідеї для ванної кімнати', 'Новогодние идеи для ванной комнаты'), ['design'], MARIIA, '2027-01-05'],
  ['small-bathroom', names('Як вибрати душову кабіну для маленької ванної', 'Как выбрать душевую кабину для маленькой ванной'), ['choice', 'small-bathroom'], ADMIN, '2026-12-24'],
  ['glass-care', names('Як доглядати за склом душової кабіни', 'Как ухаживать за стеклом душевой кабины', 'How to care for shower glass'), ['care'], IHOR, '2026-12-18'],
  ['glass-thickness', names('Скло 6 чи 8 мм: у чому різниця', 'Стекло 6 или 8 мм: в чём разница'), ['materials'], ADMIN, '2026-12-11'],
  ['shower-curtain', names('Душові двері чи шторка: що практичніше', 'Душевая дверь или шторка: что практичнее', 'Shower door or curtain: which is more practical'), ['choice'], MARIIA, '2026-12-03'],
  ['bathroom-renovation', names('Як підготувати ванну до монтажу кабіни', 'Как подготовить ванную к монтажу кабины', 'How to prepare a bathroom for a shower cabin'), ['installation', 'renovation'], IHOR, '2026-11-26'],
  ['shower-tray', names('Акриловий піддон: плюси та мінуси', 'Акриловый поддон: плюсы и минусы'), ['materials'], ADMIN, '2026-11-19'],
  ['shower-mixer', names('Змішувач для душу: на що звернути увагу', 'Смеситель для душа: на что обратить внимание', 'Shower mixer: what to look at'), ['choice'], MARIIA, '2026-11-12'],
  ['green-tile', names('Зелена плитка у ванній: 5 прикладів', 'Зелёная плитка в ванной: 5 примеров'), ['design', 'colors'], MARIIA, '2026-11-05', 'off'],
  ['overhead-shower', names('Верхній душ: як вибрати висоту', 'Верхний душ: как выбрать высоту'), ['installation'], IHOR, '2026-10-29', 'draft'],
  ['small-bathroom', names('Планування ванної до 4 м²', 'Планировка ванной до 4 м²', 'Planning a bathroom up to 4 m²'), ['planning', 'small-bathroom'], ADMIN, '2026-10-22'],
  ['glass-care', names('Як прибрати вапняний наліт зі скла', 'Как убрать известковый налёт со стекла'), ['care'], IHOR, '2026-10-15'],
  ['shower-tray', names('Який піддон вибрати: низький чи глибокий', 'Какой поддон выбрать: низкий или глубокий'), ['choice'], ADMIN, '2026-10-08'],
  ['bathroom-renovation', names('Ремонт ванної: з чого почати', 'Ремонт ванной: с чего начать', 'Bathroom renovation: where to start'), ['renovation', 'planning'], IHOR, '2026-10-01'],
  ['shower-mixer', names('Термостат чи звичайний змішувач', 'Термостат или обычный смеситель'), ['choice'], MARIIA, '2026-09-24'],
  ['glass-thickness', names('Розсувні чи розпашні двері', 'Раздвижные или распашные двери'), ['cabins', 'choice'], ADMIN, '2026-09-17'],
  ['green-tile', names('Світло у ванній: скільки ламп потрібно', 'Свет в ванной: сколько ламп нужно'), ['lighting'], MARIIA, '2026-09-10'],
  ['overhead-shower', names('Монтаж душової системи крок за кроком', 'Монтаж душевой системы шаг за шагом', 'Installing a shower system step by step'), ['installation'], IHOR, '2026-09-03'],
  ['small-bathroom', names('Як візуально збільшити ванну', 'Как визуально увеличить ванную'), ['design', 'small-bathroom'], MARIIA, '2026-08-27'],
  ['glass-thickness', names('Прозоре, матове чи тоноване скло', 'Прозрачное, матовое или тонированное стекло'), ['materials'], ADMIN, '2026-08-20', 'off'],
  ['shower-curtain', names('Догляд за профілем і роликами', 'Уход за профилем и роликами'), ['care'], IHOR, '2026-08-13'],
  ['green-tile', names('Кольори для ванної без вікна', 'Цвета для ванной без окна', 'Colours for a bathroom without a window'), ['colors', 'lighting'], MARIIA, '2026-08-06'],
  ['bathroom-renovation', names('Новий шоурум у Києві', 'Новый шоурум в Киеве'), ['news'], ADMIN, '2026-07-30', 'off'],
  ['shower-mixer', names('Чорна сантехніка: плюси та догляд', 'Чёрная сантехника: плюсы и уход', 'Black fittings: benefits and care'), ['design', 'care'], MARIIA, '2026-07-23'],
]; // prettier-ignore

export const POSTS: Post[] = ROWS.map(([photo, name, tags, author, publishedAt, state], index) => ({
  id: String(ROWS.length - index),
  name,
  photo: `${PHOTO}/${photo}.webp`,
  tags,
  author,
  publishedAt,
  isActive: !state,
  isDraft: state === 'draft',
}));

/** Only this article is filled in completely, as in the design. */
export const POST_DETAILS: Partial<Record<string, Partial<PostForm>>> = {
  23: {
    slug: 'yak-vybraty-dushovu-kabinu',
    shortText: {
      uk: '<p>Розповідаємо, які кабіни підходять для ванної до 4 м² і як не помилитися з розміром.</p>',
      ru: '<p>Рассказываем, какие кабины подходят для ванной до 4 м² и как не ошибиться с размером.</p>',
      en: '',
    },
    text: {
      uk: '<p>Для маленької ванної важливі дві речі: розмір піддона і те, як відчиняються двері. Розсувні двері не займають місця перед кабіною, тому їх вибирають найчастіше.</p><p><br></p><p>Який розмір узяти<br>Мінімальний зручний розмір: 80 × 80 см. Якщо є місце, краще взяти 90 × 90 см.</p><p><br></p><p>Перед покупкою виміряйте нішу у трьох місцях: внизу, посередині та вгорі.</p>',
      ru: '<p>Для маленькой ванной важны две вещи: размер поддона и то, как открываются двери. Раздвижные двери не занимают места перед кабиной, поэтому их выбирают чаще всего.</p><p><br></p><p>Какой размер взять<br>Минимальный удобный размер: 80 × 80 см. Если есть место, лучше взять 90 × 90 см.</p><p><br></p><p>Перед покупкой измерьте нишу в трёх местах: внизу, посередине и вверху.</p>',
      en: '',
    },
    history: {
      addedBy: AUTHORS[0],
      addedAt: '2026-12-20T14:05',
      changedBy: AUTHORS[2],
      changedAt: '2026-12-24T10:32',
    },
  },
};
