export const locales = ["uz", "ru"] as const;
export type Locale = (typeof locales)[number];

export type CategoryKey =
  | "electronics"
  | "kitchen"
  | "bathroom"
  | "household"
  | "cleaning"
  | "tools";

export const categoryKeys: CategoryKey[] = [
  "electronics",
  "kitchen",
  "bathroom",
  "household",
  "cleaning",
  "tools",
];

// English copy is kept only as the source and shape for the translations.
const en = {
  nav: {
    contact: "Contact us",
    menu: "Menu",
    close: "Close",
    language: "Language",
    skip: "Skip to content",
  },
  categories: {
    electronics: { name: "Electronics", items: "Headphones, speakers, chargers, small gadgets" },
    kitchen: { name: "Kitchen", items: "Cookware, knives, kettles, storage" },
    bathroom: { name: "Bathroom", items: "Towels, dispensers, mirrors, organisers" },
    household: { name: "Household", items: "Textiles, lighting, baskets, décor" },
    cleaning: { name: "Cleaning", items: "Detergents, mops, cloths, brushes" },
    tools: { name: "Tools", items: "Drills, hand tools, measuring, hardware" },
  },
  hero: {
    l1: "Everything",
    l2: "you need, all in",
    l3: "one place.",
    lead: "Electronics, kitchenware, bathroom and household goods, cleaning supplies and tools — chosen with care and laid out so you find what you came for.",
    primary: "Browse departments",
    secondary: "Plan a visit",
    tagNew: "New on the shelf",
  },
  intro: {
    statement:
      "One trip instead of six. We bring the everyday essentials of a home together under one roof, so a kettle, a drill bit and a bath towel are only a few aisles apart.",
    facts: [
      { k: "6", v: "departments, from electronics to tools" },
      { k: "1", v: "checkout for everything in your basket" },
      { k: "0", v: "guesswork — staff help you choose" },
    ],
  },
  catSection: {
    title: "Shop by department",
    lead: "Each department is stocked for the way people actually live — practical first, and good-looking too.",
    view: "View products",
  },
  products: {
    title: "On the shelf now",
    lead: "A selection of what you will find in store this season.",
    all: "All",
    ask: "Check availability",
    newTag: "New",
    saleTag: "Offer",
    empty: "Nothing in this department yet. Try another one.",
    note: "Prices are for demonstration and may differ in store.",
  },
  promo: {
    eyebrow: "Kitchen week",
    title: "Up to 20% off selected cookware",
    body: "Pans, pots and knife sets from the kitchen department, while the offer lasts. Ask a member of staff for the full list.",
    cta: "See kitchen products",
  },
  why: {
    title: "Why people shop with us",
    lead: "A market should save you time, not cost you an afternoon.",
    points: [
      { t: "Everything in one visit", d: "Six departments under one roof means fewer stops on your way home." },
      { t: "Checked before it is shelved", d: "Products are inspected on arrival, and anything faulty never reaches the floor." },
      { t: "Clear prices in so'm", d: "Every item carries a visible price tag. What you see is what you pay at the till." },
      { t: "Help when you want it", d: "Staff in every department can compare models, sizes and materials with you." },
    ],
  },
  store: {
    title: "Come and see it in person",
    lead: "Inside you will find shelves of kitchen appliances, cookware, thermoses and teapots. Come and see, hold and compare products before you buy — staff are on hand to help.",
    hoursLabel: "Opening hours",
    hours: "Daily, 09:00 – 21:00",
    addressLabel: "Address",
    address: "Street name, building, district — Tashkent",
    parkingLabel: "Getting here",
    parking: "Parking and transport details will be added here",
    directions: "Get directions",
    placeholder: "Placeholder",
  },
  contact: {
    title: "Talk to us",
    lead: "Ask whether an item is in stock, reserve it, or find out how to reach the store.",
    telegram: "Telegram",
    telegramValue: "@store_username",
    telegramAction: "Open chat",
    phone: "Phone",
    phoneValue: "+998 00 000 00 00",
    phoneAction: "Call",
    location: "Location",
    locationValue: "Tashkent, Uzbekistan",
    locationAction: "Open map",
  },
  footer: {
    tagline: "Everything you need, all in one place.",
    departments: "Departments",
    store: "Store",
    visit: "Plan a visit",
    contact: "Contact",
    rights: "Demonstration homepage. Name, logo and details are placeholders.",
    top: "Back to top",
  },
  currency: "so'm",
};

export type Dictionary = typeof en;

const uz: Dictionary = {
  nav: {
    contact: "Bog'lanish",
    menu: "Menyu",
    close: "Yopish",
    language: "Til",
    skip: "Asosiy qismga o'tish",
  },
  categories: {
    electronics: { name: "Elektronika", items: "Quloqchinlar, kolonkalar, quvvatlagichlar, gadjetlar" },
    kitchen: { name: "Oshxona", items: "Idishlar, pichoqlar, choynaklar, saqlash idishlari" },
    bathroom: { name: "Hammom", items: "Sochiqlar, dispenserlar, oynalar, tashkilotchilar" },
    household: { name: "Uy-ro'zg'or", items: "To'qimachilik, yoritish, savatlar, dekor" },
    cleaning: { name: "Tozalash", items: "Yuvish vositalari, shvabralar, latta, cho'tkalar" },
    tools: { name: "Asboblar", items: "Drellar, qo'l asboblari, o'lchov, mahkamlagichlar" },
  },
  hero: {
    l1: "Kerakli",
    l2: "hamma narsa —",
    l3: "bir joyda.",
    lead: "Elektronika, oshxona anjomlari, hammom va uy-ro'zg'or buyumlari, tozalash vositalari va asboblar — puxta tanlangan va izlaganingizni oson topishingiz uchun joylashtirilgan.",
    primary: "Bo'limlarni ko'rish",
    secondary: "Do'konga tashrif",
    tagNew: "Yangi mahsulot",
  },
  intro: {
    statement:
      "Olti marta emas, bir marta boring. Biz uy uchun kundalik zarur narsalarni bir tom ostiga jamladik: choynak, parma va hammom sochig'i bir-biridan bir necha qator naridagina.",
    facts: [
      { k: "6", v: "bo'lim — elektronikadan asboblargacha" },
      { k: "1", v: "kassa — savatingizdagi hamma narsa uchun" },
      { k: "0", v: "taxmin — xodimlar tanlashga yordam beradi" },
    ],
  },
  catSection: {
    title: "Bo'limlar bo'yicha xarid",
    lead: "Har bir bo'lim kundalik hayot uchun jihozlangan — avvalo amaliy, shu bilan birga chiroyli.",
    view: "Mahsulotlarni ko'rish",
  },
  products: {
    title: "Hozir peshtaxtada",
    lead: "Ushbu mavsumda do'konda topishingiz mumkin bo'lgan mahsulotlardan namunalar.",
    all: "Barchasi",
    ask: "Mavjudligini bilish",
    newTag: "Yangi",
    saleTag: "Aksiya",
    empty: "Bu bo'limda hozircha mahsulot yo'q. Boshqasini tanlang.",
    note: "Narxlar namuna uchun ko'rsatilgan va do'kondagidan farq qilishi mumkin.",
  },
  promo: {
    eyebrow: "Oshxona haftaligi",
    title: "Tanlangan idishlarga 20% gacha chegirma",
    body: "Oshxona bo'limidagi tovalar, qozonlar va pichoq to'plamlari — aksiya davomida. To'liq ro'yxatni xodimlardan so'rang.",
    cta: "Oshxona mahsulotlari",
  },
  why: {
    title: "Nega bizdan xarid qilishadi",
    lead: "Bozor vaqtingizni tejashi kerak, butun kuningizni olmasligi kerak.",
    points: [
      { t: "Hammasi bir tashrifda", d: "Bir tom ostida olti bo'lim — uyga qaytishda kamroq to'xtash." },
      { t: "Peshtaxtadan oldin tekshiriladi", d: "Mahsulotlar qabul qilinganda tekshiriladi, nuqsonlisi savdo zaliga chiqmaydi." },
      { t: "So'mda aniq narxlar", d: "Har bir mahsulotda ko'rinadigan narx yorlig'i bor. Kassada ham shu narxni to'laysiz." },
      { t: "Kerak bo'lganda yordam", d: "Har bir bo'limdagi xodimlar modellar, o'lchamlar va materiallarni solishtirishga yordam beradi." },
    ],
  },
  store: {
    title: "Kelib, o'z ko'zingiz bilan ko'ring",
    lead: "Ichkarida oshxona texnikasi, idish-tovoqlar, termoslar va choynaklar bilan to'la javonlar. Kelib, mahsulotlarni xarid qilishdan oldin ko'ring, ushlab ko'ring va solishtiring — xodimlar yordam berishadi.",
    hoursLabel: "Ish vaqti",
    hours: "Har kuni, 09:00 – 21:00",
    addressLabel: "Manzil",
    address: "Ko'cha nomi, uy, tuman — Toshkent",
    parkingLabel: "Qanday yetib borish",
    parking: "Avtoturargoh va transport haqida ma'lumot shu yerda bo'ladi",
    directions: "Yo'nalishni olish",
    placeholder: "Namuna",
  },
  contact: {
    title: "Biz bilan bog'laning",
    lead: "Mahsulot mavjudligini so'rang, band qiling yoki do'konga qanday borishni bilib oling.",
    telegram: "Telegram",
    telegramValue: "@store_username",
    telegramAction: "Chatni ochish",
    phone: "Telefon",
    phoneValue: "+998 00 000 00 00",
    phoneAction: "Qo'ng'iroq qilish",
    location: "Manzil",
    locationValue: "Toshkent, O'zbekiston",
    locationAction: "Xaritada ochish",
  },
  footer: {
    tagline: "Kerakli hamma narsa — bir joyda.",
    departments: "Bo'limlar",
    store: "Do'kon",
    visit: "Tashrifni rejalash",
    contact: "Aloqa",
    rights: "Namuna bosh sahifa. Nom, logotip va ma'lumotlar vaqtinchalik.",
    top: "Yuqoriga",
  },
  currency: "so'm",
};

const ru: Dictionary = {
  nav: {
    contact: "Связаться",
    menu: "Меню",
    close: "Закрыть",
    language: "Язык",
    skip: "Перейти к содержимому",
  },
  categories: {
    electronics: { name: "Электроника", items: "Наушники, колонки, зарядные устройства, гаджеты" },
    kitchen: { name: "Кухня", items: "Посуда, ножи, чайники, хранение" },
    bathroom: { name: "Ванная", items: "Полотенца, дозаторы, зеркала, органайзеры" },
    household: { name: "Для дома", items: "Текстиль, освещение, корзины, декор" },
    cleaning: { name: "Уборка", items: "Моющие средства, швабры, салфетки, щётки" },
    tools: { name: "Инструменты", items: "Дрели, ручной инструмент, измерения, крепёж" },
  },
  hero: {
    l1: "Всё",
    l2: "необходимое —",
    l3: "в одном месте.",
    lead: "Электроника, посуда, товары для ванной и дома, бытовая химия и инструменты — отобранные с заботой и разложенные так, чтобы вы сразу нашли нужное.",
    primary: "Смотреть отделы",
    secondary: "Как добраться",
    tagNew: "Новинка",
  },
  intro: {
    statement:
      "Одна поездка вместо шести. Мы собрали всё необходимое для дома под одной крышей: чайник, сверло и банное полотенце — всего в нескольких рядах друг от друга.",
    facts: [
      { k: "6", v: "отделов — от электроники до инструментов" },
      { k: "1", v: "касса для всей вашей корзины" },
      { k: "0", v: "догадок — консультанты помогут выбрать" },
    ],
  },
  catSection: {
    title: "Отделы магазина",
    lead: "Каждый отдел собран для настоящей жизни — сначала практично, но и красиво.",
    view: "Смотреть товары",
  },
  products: {
    title: "Сейчас на полках",
    lead: "Подборка товаров, которые вы найдёте в магазине в этом сезоне.",
    all: "Все",
    ask: "Уточнить наличие",
    newTag: "Новинка",
    saleTag: "Акция",
    empty: "В этом отделе пока нет товаров. Выберите другой.",
    note: "Цены указаны для примера и могут отличаться в магазине.",
  },
  promo: {
    eyebrow: "Неделя кухни",
    title: "До 20% скидки на избранную посуду",
    body: "Сковороды, кастрюли и наборы ножей из кухонного отдела — пока действует акция. Полный список уточняйте у консультантов.",
    cta: "Товары для кухни",
  },
  why: {
    title: "Почему выбирают нас",
    lead: "Магазин должен экономить ваше время, а не отнимать целый день.",
    points: [
      { t: "Всё за один визит", d: "Шесть отделов под одной крышей — меньше остановок по дороге домой." },
      { t: "Проверено до полки", d: "Товары проверяют при приёмке, брак не попадает в торговый зал." },
      { t: "Понятные цены в сумах", d: "На каждом товаре есть ценник. Что видите — то и платите на кассе." },
      { t: "Помощь, когда нужна", d: "Консультанты в каждом отделе помогут сравнить модели, размеры и материалы." },
    ],
  },
  store: {
    title: "Приходите посмотреть вживую",
    lead: "Внутри — полки с кухонной техникой, посудой, термосами и чайниками. Приходите, чтобы посмотреть, подержать в руках и сравнить товары перед покупкой — консультанты всегда помогут.",
    hoursLabel: "Часы работы",
    hours: "Ежедневно, 09:00 – 21:00",
    addressLabel: "Адрес",
    address: "Улица, дом, район — Ташкент",
    parkingLabel: "Как добраться",
    parking: "Здесь появится информация о парковке и транспорте",
    directions: "Построить маршрут",
    placeholder: "Пример",
  },
  contact: {
    title: "Напишите нам",
    lead: "Уточните наличие товара, забронируйте его или узнайте, как добраться до магазина.",
    telegram: "Telegram",
    telegramValue: "@store_username",
    telegramAction: "Открыть чат",
    phone: "Телефон",
    phoneValue: "+998 00 000 00 00",
    phoneAction: "Позвонить",
    location: "Адрес",
    locationValue: "Ташкент, Узбекистан",
    locationAction: "Открыть карту",
  },
  footer: {
    tagline: "Всё необходимое — в одном месте.",
    departments: "Отделы",
    store: "Магазин",
    visit: "Как добраться",
    contact: "Контакты",
    rights: "Демонстрационная главная страница. Название, логотип и данные — временные.",
    top: "Наверх",
  },
  currency: "сум",
};

export const dictionaries: Record<Locale, Dictionary> = { uz, ru };

export function formatPrice(value: number, locale: Locale) {
  const n = new Intl.NumberFormat("ru-RU").format(value).replace(/\u00a0|\u202f/g, " ");
  return `${n} ${dictionaries[locale].currency}`;
}
