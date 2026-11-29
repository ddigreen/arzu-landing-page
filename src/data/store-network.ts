export type CountryCode = "KZ" | "UZ" | "KG" | "RU" | "DE";
export type Partner = { name: string; outlets: string };
export type City = {
  id: number;
  name: string;
  country: CountryCode;
  region?: string;
  partners: Partner[];
  totalOutlets: number;
};

// Source: Список контрагентов на 05.01.2026 г (ТОО «Та-Мак», фабрика Arzu)
export const cities: City[] = [
  { id: 1, name: "Тараз", country: "KZ", totalOutlets: 2576, partners: [
      { name: "ТОО «Артемида Тараз»", outlets: "2 500" },
      { name: "ТОО «Фиркан сети»", outlets: "24" },
      { name: "ТОО «В/К сети»", outlets: "49" },
      { name: "ИП Джанабекова", outlets: "1" },
      { name: "ТОО «АсЭко»", outlets: "1" },
      { name: "ИП Рыскалова (Каспий магазин)", outlets: "1" },
    ] },
  { id: 2, name: "Шымкент", country: "KZ", totalOutlets: 3000, partners: [{ name: "ТОО «Pilot»", outlets: "3 000" }] },
  { id: 3, name: "Туркестан", country: "KZ", totalOutlets: 1000, partners: [{ name: "ТОО «ИЖБ»", outlets: "1 000" }] },
  { id: 4, name: "Кызылорда", country: "KZ", totalOutlets: 3500, partners: [{ name: "ТОО «Дара Кызылорда»", outlets: "3 500" }] },
  { id: 5, name: "Актобе", country: "KZ", totalOutlets: 62, partners: [{ name: "ТОО «Анвар»", outlets: "62 маркета" }] },
  { id: 6, name: "Алматы", country: "KZ", totalOutlets: 6197, partners: [
      { name: "ТОО «Тоймарт»", outlets: "41" },
      { name: "ТОО «Small»", outlets: "156" },
      { name: "ESC Trade Company", outlets: "6 000" },
      { name: "ТОО «Arbuz Group» (маркетплейс)", outlets: "—" },
      { name: "ТОО «Улан трейд»", outlets: "—" },
    ] },
  { id: 7, name: "Астана", country: "KZ", totalOutlets: 4000, partners: [
      { name: "ТОО «Тауык хаус»", outlets: "4 000" },
      { name: "ТОО «Максат трейд»", outlets: "—" },
    ] },
  { id: 8, name: "Актау", country: "KZ", totalOutlets: 1500, partners: [{ name: "ТОО «Кобзал»", outlets: "1 500" }] },
  { id: 9, name: "Атырау", country: "KZ", totalOutlets: 2500, partners: [{ name: "ТОО «Казына Атырау»", outlets: "2 500" }] },
  { id: 10, name: "Костанай", country: "KZ", totalOutlets: 1766, partners: [{ name: "ТОО «Максат трейд»", outlets: "1 766" }] },
  { id: 11, name: "Кокшетау", country: "KZ", totalOutlets: 1427, partners: [{ name: "ТОО «Максат трейд»", outlets: "1 427" }] },
  { id: 12, name: "Петропавловск", country: "KZ", totalOutlets: 757, partners: [{ name: "ТОО «Максат трейд»", outlets: "757" }] },
  { id: 13, name: "Павлодар", country: "KZ", totalOutlets: 1200, partners: [
      { name: "ТОО «Парма М»", outlets: "1 200" },
      { name: "ТОО «Интерфуд»", outlets: "—" },
    ] },
  { id: 14, name: "Усть-Каменогорск, Семей", country: "KZ", region: "ВКО", totalOutlets: 1500, partners: [{ name: "ТОО «Юкон Трейд»", outlets: "1 500" }] },
  { id: 15, name: "Караганда", country: "KZ", totalOutlets: 2500, partners: [
      { name: "ТОО «Трояна»", outlets: "2 500" },
      { name: "ТОО «Жалгас Трейд»", outlets: "—" },
    ] },
  { id: 16, name: "Уральск", country: "KZ", totalOutlets: 1300, partners: [{ name: "ИП «Алем Foods»", outlets: "1 300" }] },
  { id: 17, name: "Балхаш", country: "KZ", totalOutlets: 100, partners: [{ name: "ИП Парпиев опт", outlets: "100" }] },
  { id: 18, name: "Ташкент", country: "UZ", totalOutlets: 5000, partners: [{ name: "ООО «Тимур Савдо Инвест»", outlets: "5 000" }] },
  { id: 19, name: "Талас", country: "KG", totalOutlets: 500, partners: [{ name: "ИП Мадиярбек уулу", outlets: "500" }] },
  { id: 20, name: "Бишкек", country: "KG", totalOutlets: 1000, partners: [{ name: "ОсОО «Байболат Групп»", outlets: "1 000" }] },
  { id: 21, name: "Орск", country: "RU", totalOutlets: 1500, partners: [{ name: "ТОО «Данабаев М.Е.»", outlets: "1 500" }] },
  { id: 22, name: "Оренбург", country: "RU", totalOutlets: 1500, partners: [{ name: "ИП Жанжигитов", outlets: "1 500" }] },
  { id: 23, name: "Германия", country: "DE", totalOutlets: 5000, partners: [{ name: "Lackmann Fleisch- und Feinkostfabrik GmbH", outlets: "5 000" }] },
];

export const countryFlags: Record<CountryCode, string> = {
  KZ: "🇰🇿", UZ: "🇺🇿", KG: "🇰🇬", RU: "🇷🇺", DE: "🇩🇪",
};
export const countryNames: Record<CountryCode, string> = {
  KZ: "Казахстан", UZ: "Узбекистан", KG: "Кыргызстан",
  RU: "Россия (Оренбургская обл.)", DE: "Германия",
};
export const countryShort: Record<CountryCode, string> = {
  KZ: "Казахстан", UZ: "Узбекистан", KG: "Кыргызстан", RU: "Россия", DE: "Германия",
};
export const countryNamesKk: Record<CountryCode, string> = {
  KZ: "Қазақстан", UZ: "Өзбекстан", KG: "Қырғызстан",
  RU: "Ресей (Орынбор облысы)", DE: "Германия",
};
export const countryShortKk: Record<CountryCode, string> = {
  KZ: "Қазақстан", UZ: "Өзбекстан", KG: "Қырғызстан", RU: "Ресей", DE: "Германия",
};
// Display names are separate from the original names used as map coordinate keys.
export const cityNamesKk: Record<string, string> = {
  "Туркестан": "Түркістан",
  "Кызылорда": "Қызылорда",
  "Актобе": "Ақтөбе",
  "Актау": "Ақтау",
  "Костанай": "Қостанай",
  "Кокшетау": "Көкшетау",
  "Петропавловск": "Петропавл",
  "Усть-Каменогорск, Семей": "Өскемен, Семей",
  "Караганда": "Қарағанды",
  "Уральск": "Орал",
  "Балхаш": "Балқаш",
  "Ташкент": "Ташкент",
  "Бишкек": "Бішкек",
  "Оренбург": "Орынбор",
};

export const totalOutlets = cities.reduce((s, c) => s + c.totalOutlets, 0);
export const totalPartners = cities.reduce((s, c) => s + c.partners.length, 0);
// The same company can serve several cities (e.g. «Максат трейд»), so the number
// shown to visitors as "partners" counts distinct companies, not partner rows.
export const uniquePartnerCount = new Set(cities.flatMap((c) => c.partners.map((p) => p.name))).size;
export const totalCountries = new Set(cities.map((c) => c.country)).size;
