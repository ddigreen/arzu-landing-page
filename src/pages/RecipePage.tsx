import { useParams } from "react-router-dom";
import { recipes } from "@/data/recipes";
import { products } from "@/data/products";
import { localizedRecipe, localizedProduct } from "@/lib/localized-content";
import { getResponsiveImage } from "@/lib/responsive-images";
import { localPath, ui, useLocale } from "@/lib/locale";
import PageLayout from "@/components/PageLayout";
import CookingMode from "@/components/CookingMode";
import NotFound from "@/pages/NotFound";
export default function RecipePage() {
  const { slug } = useParams(); const locale = useLocale();
  const original = recipes.find((recipe) => recipe.slug === slug);
  if (!original) return <NotFound />;
  const recipe = localizedRecipe(original, locale); const text = ui[locale];
  const related = products.filter((product) => recipe.slug === "lagman" ? product.slug === "lagman-tomato-300" : ["zhaima-300", "classic-900"].includes(product.slug));
  return <PageLayout><article><div className="grid md:grid-cols-2 gap-10 items-start"><img {...getResponsiveImage(recipe.image)} sizes="(min-width:768px) 45vw, 90vw" alt={recipe.name} fetchPriority="high" decoding="async" className="aspect-square w-full object-cover rounded-2xl" /><div><span className="text-sm text-muted-foreground">ARZU / {text.recipes}</span><h1 className="font-display text-4xl md:text-5xl mt-4 mb-7">{recipe.name}</h1><dl className="space-y-5"><div><dt className="text-sm text-muted-foreground">{text.total}</dt><dd className="text-xl mt-2">{recipe.cookTime}</dd></div><div><dt className="text-sm text-muted-foreground">{text.serving}</dt><dd className="text-xl mt-2">{recipe.servings}</dd></div></dl><p className="text-sm text-muted-foreground leading-relaxed mt-6">{recipe.timingNote}</p><div className="mt-6 flex flex-wrap gap-3 print:hidden"><CookingMode recipe={recipe} /><button type="button" className="btn-secondary" onClick={() => window.print()}>{text.print}</button></div></div></div><div className="grid md:grid-cols-[1fr_2fr] gap-10 mt-14"><section><h2 className="font-display text-3xl mb-5">{text.ingredients}</h2><ul className="space-y-3 text-muted-foreground">{recipe.ingredients.map((ingredient) => <li key={ingredient} className="pb-3 border-b border-border">{ingredient}</li>)}</ul></section><section><h2 className="font-display text-3xl mb-5">{text.steps}</h2><ol className="space-y-6">{recipe.fullSteps.map((step, index) => <li key={step} className="flex gap-4"><span className="rounded-full bg-primary/15 text-foreground w-9 h-9 flex items-center justify-center shrink-0">{index + 1}</span><p className="leading-relaxed pt-1">{step}</p></li>)}</ol></section></div></article><section className="mt-14 border-t border-border pt-8"><h2 className="font-display text-2xl mb-5">{text.related}</h2><div className="flex flex-wrap gap-4">{related.map((product) => <a className="btn-secondary" href={localPath(locale, `/products/${product.slug}/`)} key={product.slug}>{localizedProduct(product, locale).name} · {product.weight} →</a>)}</div></section></PageLayout>;
}
