export type FeastDish = "beshbarmak" | "lagman" | "lasagna-zhaima";
type Ingredient = { key: string; ru: string; kk: string; perGuest: number; unit: "g" | "ml" | "piece" | "clove" };
export const feastDishes: { slug: FeastDish; products: string[]; defaultProduct: string; ingredients: Ingredient[] }[] = [
  // Beshbarmak retains the existing approximate event-planning quantities.
  { slug: "beshbarmak", products: ["classic-900", "zhaima-300", "premium-980", "zhaima-3kg", "astau-980", "astau-1800", "sochni-300", "sochni-tomato-300"], defaultProduct: "classic-900", ingredients: [
    { key: "pasta", ru: "Сухая жайма", kk: "Құрғақ жайма", perGuest: 150, unit: "g" },
    { key: "meat", ru: "Мясо", kk: "Ет", perGuest: 300, unit: "g" },
    { key: "onion", ru: "Лук", kk: "Пияз", perGuest: 50, unit: "g" },
    { key: "potato", ru: "Картофель", kk: "Картоп", perGuest: 100, unit: "g" },
  ] },
  // Other quantities are scaled from the site's existing recipes for four servings.
  { slug: "lagman", products: ["lagman-tomato-300", "lagman-300"], defaultProduct: "lagman-tomato-300", ingredients: [
    { key: "pasta", ru: "Сухая лапша", kk: "Құрғақ кеспе", perGuest: 100, unit: "g" },
    { key: "meat", ru: "Говядина или баранина", kk: "Сиыр немесе қой еті", perGuest: 125, unit: "g" },
    { key: "pepper", ru: "Болгарский перец", kk: "Болгар бұрышы", perGuest: .5, unit: "piece" },
    { key: "carrot", ru: "Морковь", kk: "Сәбіз", perGuest: .25, unit: "piece" },
    { key: "onion", ru: "Лук", kk: "Пияз", perGuest: .25, unit: "piece" },
    { key: "tomato", ru: "Помидоры", kk: "Қызанақ", perGuest: .75, unit: "piece" },
    { key: "garlic", ru: "Чеснок", kk: "Сарымсақ", perGuest: .75, unit: "clove" },
  ] },
  { slug: "lasagna-zhaima", products: ["zhaima-300", "classic-900", "premium-980", "zhaima-3kg", "astau-980", "astau-1800"], defaultProduct: "zhaima-300", ingredients: [
    { key: "pasta", ru: "Сухая жайма", kk: "Құрғақ жайма", perGuest: 75, unit: "g" },
    { key: "meat", ru: "Говяжий фарш", kk: "Сиыр етінің тартпасы", perGuest: 125, unit: "g" },
    { key: "sauce", ru: "Томатный соус", kk: "Қызанақ тұздығы", perGuest: 100, unit: "g" },
    { key: "onion", ru: "Лук", kk: "Пияз", perGuest: .25, unit: "piece" },
    { key: "garlic", ru: "Чеснок", kk: "Сарымсақ", perGuest: .5, unit: "clove" },
    { key: "mozzarella", ru: "Моцарелла", kk: "Моцарелла", perGuest: 62.5, unit: "g" },
    { key: "parmesan", ru: "Пармезан", kk: "Пармезан", perGuest: 25, unit: "g" },
    { key: "bechamel", ru: "Бешамель", kk: "Бешамель", perGuest: 75, unit: "ml" },
  ] },
];

export function packageGrams(weight: string) {
  const match = weight.trim().match(/^(\d+(?:[.,]\d+)?)\s*(кг|г)$/);
  if (!match) throw new Error("Invalid package weight");
  const grams = Math.round(Number(match[1].replace(",", ".")) * (match[2] === "кг" ? 1000 : 1));
  if (!Number.isFinite(grams) || grams <= 0) throw new Error("Invalid package weight");
  return grams;
}

export function calculateFeastPlan(dish: FeastDish, guests: number, bigAppetite: boolean, gramsPerPack: number) {
  const config = feastDishes.find((item) => item.slug === dish);
  if (!config || !Number.isInteger(guests) || guests < 5 || guests > 100 || !Number.isInteger(gramsPerPack) || gramsPerPack <= 0) throw new Error("Invalid feast plan");
  const multiplier = guests * (bigAppetite ? 1.5 : 1);
  const ingredients = config.ingredients.map((item) => ({ ...item, amount: item.unit === "piece" || item.unit === "clove" ? Math.ceil(item.perGuest * multiplier) : Math.round(item.perGuest * multiplier) }));
  const pastaGrams = ingredients[0].amount;
  const packs = Math.ceil(pastaGrams / gramsPerPack);
  return { ingredients, pastaGrams, packs, spareGrams: packs * gramsPerPack - pastaGrams };
}

export function feastAmount(amount: number, unit: Ingredient["unit"], locale: "ru" | "kk") {
  // ru-RU (1,5 / 49 385) matches the Kazakh convention and is available in every
  // browser; kk-KZ falls back to "1.5" in browsers without Kazakh locale data,
  // which also breaks hydration of the prerendered Kazakh pages.
  const format = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });
  if (unit === "g") return amount >= 1000 ? `${format.format(amount / 1000)} кг` : `${format.format(amount)} г`;
  if (unit === "ml") return `${format.format(amount)} мл`;
  return `${format.format(amount)} ${unit === "clove" ? locale === "kk" ? "тісше" : "зубч." : locale === "kk" ? "дана" : "шт."}`;
}
