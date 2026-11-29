import { recipes } from "@/data/recipes";
import { localizedRecipe } from "@/lib/localized-content";
import { getResponsiveImage } from "@/lib/responsive-images";
import { localPath, ui, useLocale } from "@/lib/locale";
export default function RecipeGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const locale = useLocale();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return <div className="grid md:grid-cols-3 gap-8 mt-8">{recipes.map((original) => { const recipe = localizedRecipe(original, locale); return <article key={recipe.slug} className="bg-card rounded-2xl overflow-hidden border border-border flex flex-col"><a href={localPath(locale, `/recipes/${recipe.slug}/`)}><img {...getResponsiveImage(recipe.image)} sizes="(min-width:768px) 30vw, 90vw" alt={recipe.name} loading="lazy" decoding="async" className="aspect-square w-full object-cover" /></a><div className="p-6 flex flex-col flex-1"><Heading className="font-display text-2xl mb-3"><a href={localPath(locale, `/recipes/${recipe.slug}/`)}>{recipe.name}</a></Heading><p className="text-muted-foreground text-sm mb-5">{recipe.cookTime} · {recipe.servings}</p><a href={localPath(locale, `/recipes/${recipe.slug}/`)} className="btn-secondary text-center mt-auto">{ui[locale].details} →</a></div></article>; })}</div>;
}
