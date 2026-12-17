import type { CategoryKey, Locale } from "./i18n";

type Localized = Record<Locale | "en", string>;

export type Product = {
  id: string;
  category: CategoryKey;
  image: string;
  name: Localized;
  detail: Localized;
  price: number;
  oldPrice?: number;
  tag?: "new" | "sale";
};

/** Demonstration products. Names are generic; no real brands or prices. */
export const products: Product[] = [
  {
    id: "headphones",
    category: "electronics",
    image: "/images/p-headphones.jpg",
    name: { en: "Wireless over-ear headphones", uz: "Simsiz quloqchinlar", ru: "Беспроводные наушники" },
    detail: { en: "Noise reduction, 30 h battery", uz: "Shovqinni pasaytirish, 30 soat", ru: "Шумоподавление, 30 ч работы" },
    price: 1290000,
    tag: "new",
  },
  {
    id: "speaker",
    category: "electronics",
    image: "/images/p-speaker.jpg",
    name: { en: "Portable Bluetooth speaker", uz: "Portativ Bluetooth kolonka", ru: "Портативная Bluetooth-колонка" },
    detail: { en: "Splash-proof, 12 h playback", uz: "Suvdan himoyalangan, 12 soat", ru: "Влагозащита, 12 ч звучания" },
    price: 640000,
  },
  {
    id: "skillet",
    category: "kitchen",
    image: "/images/p-skillet.jpg",
    name: { en: "Chef's knife set with roll", uz: "Oshpaz pichoqlari to'plami", ru: "Набор поварских ножей в чехле" },
    detail: { en: "Five pieces, wooden handles", uz: "Besh dona, yog'och dastali", ru: "Пять предметов, деревянные ручки" },
    price: 612000,
    oldPrice: 765000,
    tag: "sale",
  },
  {
    id: "kettle",
    category: "kitchen",
    image: "/images/p-kettle.jpg",
    name: { en: "Stovetop kettle, 1.7 L", uz: "Plita uchun choynak, 1,7 l", ru: "Чайник для плиты, 1,7 л" },
    detail: { en: "Stainless steel, whistle lid", uz: "Zanglamas po'lat, hushtakli", ru: "Нержавеющая сталь, свисток" },
    price: 315000,
  },
  {
    id: "towels",
    category: "bathroom",
    image: "/images/p-towels.jpg",
    name: { en: "Cotton bath towel set", uz: "Paxta sochiqlar to'plami", ru: "Набор хлопковых полотенец" },
    detail: { en: "Three sizes, 500 g/m²", uz: "Uch o'lcham, 500 g/m²", ru: "Три размера, 500 г/м²" },
    price: 268000,
  },
  {
    id: "dispenser",
    category: "bathroom",
    image: "/images/p-dispenser.jpg",
    name: { en: "Natural soap bars, set of 4", uz: "Tabiiy sovunlar, 4 dona", ru: "Натуральное мыло, 4 шт." },
    detail: { en: "Lavender, olive oil, oat", uz: "Lavanda, zaytun moyi, suli", ru: "Лаванда, оливковое масло, овёс" },
    price: 89000,
    tag: "new",
  },
  {
    id: "lamp",
    category: "household",
    image: "/images/p-lamp.jpg",
    name: { en: "Adjustable floor lamp", uz: "Sozlanadigan torsher", ru: "Регулируемый торшер" },
    detail: { en: "Steel shade, E27 fitting", uz: "Po'lat abajur, E27", ru: "Стальной плафон, цоколь E27" },
    price: 455000,
  },
  {
    id: "basket",
    category: "household",
    image: "/images/p-basket.jpg",
    name: { en: "Knitted throw blanket", uz: "To'qilgan pled", ru: "Вязаный плед" },
    detail: { en: "Soft acrylic blend, 130 × 170 cm", uz: "Yumshoq akril, 130 × 170 sm", ru: "Мягкий акрил, 130 × 170 см" },
    price: 238000,
  },
  {
    id: "spray",
    category: "cleaning",
    image: "/images/p-spray.jpg",
    name: { en: "Refillable spray bottle", uz: "To'ldiriladigan purkagich", ru: "Многоразовый распылитель" },
    detail: { en: "500 ml, adjustable nozzle", uz: "500 ml, sozlanadigan uchlik", ru: "500 мл, регулируемая насадка" },
    price: 36000,
    oldPrice: 45000,
    tag: "sale",
  },
  {
    id: "brushes",
    category: "cleaning",
    image: "/images/p-brushes.jpg",
    name: { en: "Nitrile cleaning gloves", uz: "Nitril tozalash qo'lqoplari", ru: "Нитриловые перчатки для уборки" },
    detail: { en: "Box of 50, sizes S–L", uz: "50 dona, S–L o'lchamlar", ru: "50 шт., размеры S–L" },
    price: 58000,
  },
  {
    id: "drill",
    category: "tools",
    image: "/images/p-drill.jpg",
    name: { en: "Cordless drill driver, 18 V", uz: "Akkumulyatorli drel, 18 V", ru: "Аккумуляторная дрель, 18 В" },
    detail: { en: "Two batteries, carry case", uz: "Ikki batareya, quti bilan", ru: "Два аккумулятора, кейс" },
    price: 1150000,
  },
  {
    id: "handtools",
    category: "tools",
    image: "/images/p-handtools.jpg",
    name: { en: "Hand tool set, 24 pieces", uz: "Qo'l asboblari to'plami, 24 dona", ru: "Набор ручного инструмента, 24 предмета" },
    detail: { en: "Hammer, pliers, screwdrivers", uz: "Bolg'a, ombir, otvyortkalar", ru: "Молоток, пассатижи, отвёртки" },
    price: 520000,
    tag: "new",
  },
];

export const categoryImages: Record<CategoryKey, string> = {
  electronics: "/images/c-electronics.jpg",
  kitchen: "/images/store-wall.jpg",
  bathroom: "/images/c-bathroom.jpg",
  household: "/images/c-household.jpg",
  cleaning: "/images/c-cleaning.jpg",
  tools: "/images/c-tools.jpg",
};
