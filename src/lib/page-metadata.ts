import { products } from "@/data/products";
import { recipes } from "@/data/recipes";
import { localizedProduct, localizedRecipe } from "@/lib/localized-content";
import { localeFromPath, neutralPath } from "@/lib/locale";
import { createPageMetadata, organizationJsonLd, absoluteAssetUrl } from "@/lib/seo";

export function getPageMetadata(pathname: string) {
  const locale = localeFromPath(pathname);
  const path = neutralPath(pathname).replace(/\/?$/, "/");
  if (path === "/") return createPageMetadata({ locale, path, jsonLd: organizationJsonLd(locale) });
  if (path === "/products/") return createPageMetadata({ locale, path,
    title: locale === "kk" ? "ARZU өнімдер каталогы — жайма, кеспе, макарон және ұн" : "Каталог АРЗУ — жайма, лапша, макароны и мука",
    description: locale === "kk" ? "ARZU және «Астау» өнімдерінің қаптама салмағы мен қолданылуы. Жайма, кеспе, макарон, жоғары және бірінші сұрыпты ұн." : "Ассортимент АРЗУ и «Астау»: жайма, лапша, макароны, мука высшего и первого сорта. Упаковки, фасовки и назначение продуктов." });
  if (path === "/recipes/") return createPageMetadata({ locale, path,
    title: locale === "kk" ? "ARZU өнімдерімен дайындалатын тағамдардың рецепттері" : "Рецепты с продукцией АРЗУ — бешбармак, лагман и лазанья",
    description: locale === "kk" ? "Жаймамен ет асу, лағман және лазанья. Қажетті өнімдер, үлес саны және тағамды дайындау реті." : "Бешбармак, лагман и лазанья с жаймой: ингредиенты, количество порций и пошаговое приготовление." });
  if (path === "/business/") return createPageMetadata({ locale, path,
    title: locale === "kk" ? "Серіктестерге ARZU — ассортимент және жеткізу" : "АРЗУ для бизнеса — ассортимент и поставки от ТА-МАК",
    description: locale === "kk" ? "Дүкендерге, дистрибьюторларға және HoReCa саласына арналған жайма, кеспе және ұн. Ассортимент пен жеткізу шарттарын сұрау." : "Жайма, лапша и мука для магазинов, дистрибьюторов и HoReCa. Ассортимент, фасовки и запрос условий поставки у ТОО «Та-Мак»." });
  const product = products.find((item) => path === `/products/${item.slug}/`);
  if (product) {
    const p = localizedProduct(product, locale);
    return createPageMetadata({ locale, path, title: `${p.name} · ${p.weight} — ${locale === "kk" ? "ARZU өнімі" : "АРЗУ"}`, description: p.description, image: p.image,
      jsonLd: { "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description, image: absoluteAssetUrl(p.image), brand: { "@type": "Brand", name: p.name.startsWith("Астау") ? "Астау" : "ARZU" }, manufacturer: { "@type": "Organization", name: "ТОО «Та-Мак»" } } });
  }
  const recipe = recipes.find((item) => path === `/recipes/${item.slug}/`);
  if (recipe) {
    const r = localizedRecipe(recipe, locale);
    return createPageMetadata({ locale, path, title: `${r.name} — ${locale === "kk" ? "ARZU рецепті" : "рецепт с АРЗУ"}`, description: `${r.name}. ${r.servings}. ${r.timingNote}`, image: r.image, type: "article",
      jsonLd: { "@context": "https://schema.org", "@type": "Recipe", name: r.name, image: absoluteAssetUrl(r.image), description: r.timingNote, recipeYield: r.servings, recipeIngredient: r.ingredients, recipeInstructions: r.fullSteps.map((text) => ({ "@type": "HowToStep", text })) } });
  }
  return createPageMetadata({ locale, path, title: locale === "kk" ? "Бет табылмады — ARZU" : "Страница не найдена — АРЗУ", description: locale === "kk" ? "Өнімдер каталогына немесе ARZU басты бетіне оралыңыз." : "Перейдите в каталог продукции или на главную страницу АРЗУ.", index: false });
}
