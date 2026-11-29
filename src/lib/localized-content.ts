import type { Locale } from "@/config/site";
import type { Product } from "@/data/products";
import type { Recipe } from "@/data/recipes";
import { kazakhProducts, kazakhRecipes } from "@/data/kazakh";
export function localizedProduct(product: Product, locale: Locale): Product { return locale === "kk" ? { ...product, ...kazakhProducts[product.slug] } : product; }
export function localizedRecipe(recipe: Recipe, locale: Locale): Recipe { return locale === "kk" ? { ...recipe, ...kazakhRecipes[recipe.slug] } : recipe; }
export function categoryName(category: Product["category"], locale: Locale): string { return locale === "ru" ? category : ({ "Жайма": "Жайма", "Лапша": "Кеспе", "Макароны": "Макарон", "Мука": "Ұн" })[category]; }
