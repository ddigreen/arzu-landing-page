const ruRules = new Intl.PluralRules("ru-RU");

/** Picks the Russian word form for a count: [1 партнёр, 2 партнёра, 5 партнёров]. */
export const ruPlural = (count: number, [one, few, many]: readonly [string, string, string]) => {
  const form = ruRules.select(count);
  return form === "one" ? one : form === "few" ? few : many;
};
