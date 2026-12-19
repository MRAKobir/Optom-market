// Interface text for the public website, in Uzbek (Latin) and Russian.
// Business facts (contacts, hours, address, about text, promotions, "why us")
// are NOT here: the owner manages them in the admin panel.

export const locales = ["uz", "ru"] as const;
export type Locale = (typeof locales)[number];

const uz = {
  nav: {
    home: "Bosh sahifa",
    catalog: "Katalog",
    about: "Biz haqimizda",
    promotions: "Aksiyalar",
    gallery: "Galereya",
    contact: "Aloqa",
    contactCta: "Bog'lanish",
    menu: "Menyu",
    close: "Yopish",
    language: "Til",
    skip: "Asosiy qismga o'tish",
    main: "Asosiy menyu",
  },
  hero: {
    l1: "Kerakli",
    l2: "hamma narsa —",
    l3: "bir joyda.",
    lead: "Elektronika, oshxona anjomlari, hammom va uy-ro'zg'or buyumlari, tozalash vositalari va asboblar — barchasi bir do'konda.",
    primary: "Katalogni ko'rish",
    secondary: "Manzil va aloqa",
    storefront: "Do'konning tashqi ko'rinishi",
  },
  intro: {
    statement:
      "Uy uchun kundalik zarur narsalarni bir tom ostiga jamladik: choynak, parma va hammom sochig'i bir-biridan bir necha qator naridagina.",
    categories: "bo'lim",
    products: "mahsulot katalogda",
    photos: "do'kondan surat",
  },
  catSection: {
    title: "Bo'limlar",
    lead: "Kerakli bo'limni tanlang va undagi mahsulotlarni ko'ring.",
    view: "Mahsulotlarni ko'rish",
    count: (n: number) => `${n} ta mahsulot`,
  },
  products: {
    title: "Tanlangan mahsulotlar",
    lead: "Do'konimizda topishingiz mumkin bo'lgan mahsulotlardan bir qismi.",
    all: "Barchasi",
    ask: "Mavjudligini so'rash",
    viewAll: "Butun katalog",
    empty: "Mahsulotlar tez orada qo'shiladi.",
    priceOnRequest: "Narxini so'rang",
    noPhoto: "Surat yo'q",
  },
  catalog: {
    title: "Katalog",
    lead: "Mahsulotlarni bo'lim bo'yicha saralang yoki nomi bo'yicha qidiring.",
    search: "Mahsulotni qidirish…",
    results: (n: number) => `${n} ta mahsulot`,
    noResults: "Hech narsa topilmadi. Boshqa so'z bilan qidirib ko'ring.",
    loadMore: "Yana ko'rsatish",
    clear: "Tozalash",
    filter: "Bo'lim",
  },
  product: {
    back: "Katalogga qaytish",
    category: "Bo'lim",
    description: "Tavsif",
    price: "Narx",
    contactTitle: "Bu mahsulot bo'yicha savolingiz bormi?",
    contactLead: "Mavjudligi va narxini bilish uchun biz bilan bog'laning.",
    photo: (i: number, n: number) => `Surat ${i} / ${n}`,
    related: "Shu bo'limdan",
    notFound: "Mahsulot topilmadi",
  },
  promo: {
    eyebrow: "Aksiya",
    cta: "Mahsulotlarni ko'rish",
    all: "Barcha aksiyalar",
    until: (d: string) => `${d} gacha`,
    from: (d: string) => `${d} dan`,
    title: "Aksiyalar",
    lead: "Do'konimizdagi joriy aksiya va takliflar.",
    empty: "Hozircha faol aksiyalar yo'q. Yangiliklarni kuzatib boring.",
  },
  why: {
    title: "Nega aynan biz",
  },
  store: {
    title: "Kelib, o'z ko'zingiz bilan ko'ring",
    lead: "Ichkarida oshxona texnikasi, idish-tovoqlar, termoslar va choynaklar bilan to'la javonlar. Mahsulotlarni xarid qilishdan oldin ko'ring va solishtiring.",
    hours: "Ish vaqti",
    address: "Manzil",
    directions: "Xaritada ochish",
    soon: "Ma'lumot tez orada qo'shiladi",
  },
  media: {
    title: "Do'kondan lavhalar",
    lead: "Do'konimiz va mahsulotlarimizning haqiqiy suratlari va videolari.",
    photos: "Suratlar",
    videos: "Videolar",
    empty: "Suratlar va videolar tez orada qo'shiladi.",
    viewAll: "Galereyani ochish",
    open: "Kattalashtirish",
    prev: "Oldingi",
    next: "Keyingi",
  },
  about: {
    title: "Biz haqimizda",
    empty: "Do'kon haqida ma'lumot tez orada qo'shiladi.",
  },
  contact: {
    title: "Biz bilan bog'laning",
    lead: "Mahsulot mavjudligini so'rang yoki do'konga qanday borishni bilib oling.",
    telegram: "Telegram",
    telegramAction: "Chatni ochish",
    phone: "Telefon",
    phoneAction: "Qo'ng'iroq qilish",
    instagram: "Instagram",
    instagramAction: "Sahifani ochish",
    location: "Manzil",
    locationAction: "Xaritada ochish",
    hours: "Ish vaqti",
    empty: "Aloqa ma'lumotlari tez orada qo'shiladi.",
    page: "Aloqa va manzil",
  },
  footer: {
    tagline: "Kerakli hamma narsa — bir joyda.",
    sections: "Bo'limlar",
    pages: "Sahifalar",
    contact: "Aloqa",
    rights: "Barcha huquqlar himoyalangan.",
    top: "Yuqoriga",
  },
  currency: "so'm",
};

export type Dictionary = typeof uz;

const ru: Dictionary = {
  nav: {
    home: "Главная",
    catalog: "Каталог",
    about: "О нас",
    promotions: "Акции",
    gallery: "Галерея",
    contact: "Контакты",
    contactCta: "Связаться",
    menu: "Меню",
    close: "Закрыть",
    language: "Язык",
    skip: "Перейти к содержимому",
    main: "Главное меню",
  },
  hero: {
    l1: "Всё",
    l2: "необходимое —",
    l3: "в одном месте.",
    lead: "Электроника, посуда, товары для ванной и дома, бытовая химия и инструменты — всё в одном магазине.",
    primary: "Смотреть каталог",
    secondary: "Адрес и контакты",
    storefront: "Вход в магазин",
  },
  intro: {
    statement:
      "Мы собрали всё необходимое для дома под одной крышей: чайник, сверло и банное полотенце — всего в нескольких рядах друг от друга.",
    categories: "отделов",
    products: "товаров в каталоге",
    photos: "фото из магазина",
  },
  catSection: {
    title: "Отделы",
    lead: "Выберите отдел и посмотрите его товары.",
    view: "Смотреть товары",
    count: (n: number) => `Товаров: ${n}`,
  },
  products: {
    title: "Избранные товары",
    lead: "Часть товаров, которые вы найдёте в нашем магазине.",
    all: "Все",
    ask: "Уточнить наличие",
    viewAll: "Весь каталог",
    empty: "Товары скоро появятся.",
    priceOnRequest: "Цена по запросу",
    noPhoto: "Нет фото",
  },
  catalog: {
    title: "Каталог",
    lead: "Отфильтруйте товары по отделу или найдите по названию.",
    search: "Поиск товара…",
    results: (n: number) => `Найдено: ${n}`,
    noResults: "Ничего не найдено. Попробуйте другой запрос.",
    loadMore: "Показать ещё",
    clear: "Сбросить",
    filter: "Отдел",
  },
  product: {
    back: "Назад в каталог",
    category: "Отдел",
    description: "Описание",
    price: "Цена",
    contactTitle: "Есть вопрос по этому товару?",
    contactLead: "Свяжитесь с нами, чтобы уточнить наличие и цену.",
    photo: (i: number, n: number) => `Фото ${i} из ${n}`,
    related: "Из этого отдела",
    notFound: "Товар не найден",
  },
  promo: {
    eyebrow: "Акция",
    cta: "Смотреть товары",
    all: "Все акции",
    until: (d: string) => `до ${d}`,
    from: (d: string) => `с ${d}`,
    title: "Акции",
    lead: "Текущие акции и предложения нашего магазина.",
    empty: "Сейчас активных акций нет. Следите за новостями.",
  },
  why: {
    title: "Почему мы",
  },
  store: {
    title: "Приходите посмотреть вживую",
    lead: "Внутри — полки с кухонной техникой, посудой, термосами и чайниками. Посмотрите и сравните товары перед покупкой.",
    hours: "Часы работы",
    address: "Адрес",
    directions: "Открыть карту",
    soon: "Информация скоро появится",
  },
  media: {
    title: "Из нашего магазина",
    lead: "Настоящие фото и видео нашего магазина и товаров.",
    photos: "Фото",
    videos: "Видео",
    empty: "Фото и видео скоро появятся.",
    viewAll: "Открыть галерею",
    open: "Увеличить",
    prev: "Предыдущее",
    next: "Следующее",
  },
  about: {
    title: "О нас",
    empty: "Информация о магазине скоро появится.",
  },
  contact: {
    title: "Свяжитесь с нами",
    lead: "Уточните наличие товара или узнайте, как добраться до магазина.",
    telegram: "Telegram",
    telegramAction: "Открыть чат",
    phone: "Телефон",
    phoneAction: "Позвонить",
    instagram: "Instagram",
    instagramAction: "Открыть страницу",
    location: "Адрес",
    locationAction: "Открыть карту",
    hours: "Часы работы",
    empty: "Контактные данные скоро появятся.",
    page: "Контакты и адрес",
  },
  footer: {
    tagline: "Всё необходимое — в одном месте.",
    sections: "Отделы",
    pages: "Страницы",
    contact: "Контакты",
    rights: "Все права защищены.",
    top: "Наверх",
  },
  currency: "сум",
};

export const dictionaries: Record<Locale, Dictionary> = { uz, ru };

export function formatPrice(value: number, locale: Locale) {
  const n = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 })
    .format(value)
    .replace(/\u00a0|\u202f/g, " ");
  return `${n} ${dictionaries[locale].currency}`;
}

const months = {
  uz: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"],
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
};

/** "2026-12-31" → "31 dekabr" / "31 декабря" (no Intl dependence for uz). */
export function formatDay(iso: string, locale: Locale) {
  const [, m, d] = iso.split("-").map(Number);
  return `${d} ${months[locale][m - 1]}`;
}
