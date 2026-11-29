export type BusinessUnit = "packs" | "kg" | "tonnes";
export type BusinessRequestLine = { slug: string; quantity: string; unit: BusinessUnit };
export type BusinessRequestProduct = { slug: string; name: string; weight: string };
export type BusinessRequestDetails = { company: string; city: string; note: string };

const units = {
  ru: { packs: "уп.", kg: "кг", tonnes: "т" },
  kk: { packs: "қапт.", kg: "кг", tonnes: "т" },
} as const;

const cleanLine = (value: string) => value.trim().replace(/\s+/g, " ");

export function buildBusinessRequest(
  locale: "ru" | "kk",
  details: BusinessRequestDetails,
  lines: BusinessRequestLine[],
  catalogue: BusinessRequestProduct[],
): { ok: true; message: string } | { ok: false; field: "company" | "city" | "lines" | "length"; message: string } {
  const kk = locale === "kk";
  const company = cleanLine(details.company);
  const city = cleanLine(details.city);
  if (!company || company.length > 80) return { ok: false, field: "company", message: kk ? "Компания атауын жазыңыз (80 таңбаға дейін)." : "Укажите компанию — до 80 символов." };
  if (!city || city.length > 60) return { ok: false, field: "city", message: kk ? "Жеткізу қаласын жазыңыз (60 таңбаға дейін)." : "Укажите город поставки — до 60 символов." };
  if (!lines.length || new Set(lines.map((line) => line.slug)).size !== lines.length) return { ok: false, field: "lines", message: kk ? "Кемінде бір өнімді таңдаңыз." : "Выберите хотя бы один товар." };

  const rows: string[] = [];
  for (const line of lines) {
    const product = catalogue.find((item) => item.slug === line.slug);
    const rawQuantity = line.quantity.trim();
    const quantity = Number(rawQuantity.replace(",", "."));
    if (!product || !Object.prototype.hasOwnProperty.call(units[locale], line.unit) || !/^\d+(?:[.,]\d{1,3})?$/.test(rawQuantity)
      || !Number.isFinite(quantity) || quantity <= 0 || quantity > 1_000_000 || (line.unit === "packs" && !Number.isInteger(quantity))) {
      return { ok: false, field: "lines", message: kk ? "Өнім мөлшерін тексеріңіз: оң сан, қаптама үшін — бүтін сан." : "Проверьте количество: положительное число, для упаковок — целое." };
    }
    // ru-RU decimals (1,5) are also correct for Kazakh and exist in every browser.
    const formatted = quantity.toLocaleString("ru-RU", { maximumFractionDigits: 3, useGrouping: false });
    rows.push(`• ${product.name}, ${product.weight} — ${formatted} ${units[locale][line.unit]}`);
  }

  const note = details.note.trim();
  const message = [
    kk ? "ARZU жеткізу шарттары туралы сұрау" : "Запрос условий поставки ARZU",
    `Компания: ${company}`,
    `${kk ? "Қала" : "Город"}: ${city}`,
    "",
    kk ? "Қызықтыратын өнімдер:" : "Интересующая продукция:",
    ...rows,
    ...(note ? ["", `${kk ? "Ескерту" : "Комментарий"}: ${note}`] : []),
    "",
    kk ? "Өнімнің бар-жоғын, бағасын және жеткізу шарттарын нақтылауды сұраймын." : "Прошу уточнить наличие, цены и условия поставки.",
  ].join("\n");
  if (message.length > 1000) return { ok: false, field: "length", message: kk ? "Хабарлама 1000 таңбадан асты. Компания атауын немесе ескертуді қысқартыңыз." : "Заявка длиннее 1000 символов. Сократите название компании или комментарий." };
  return { ok: true, message };
}
