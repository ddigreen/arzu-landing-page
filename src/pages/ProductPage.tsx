import { useParams } from "react-router-dom";
import { products } from "@/data/products";
import { contact } from "@/config/contact";
import { getResponsiveImage } from "@/lib/responsive-images";
import { localizedProduct, categoryName } from "@/lib/localized-content";
import { localPath, ui, useLocale } from "@/lib/locale";
import PageLayout from "@/components/PageLayout";
import NotFound from "@/pages/NotFound";
export default function ProductPage() {
  const { slug } = useParams(); const locale = useLocale();
  const original = products.find((product) => product.slug === slug);
  if (!original) return <NotFound />;
  const product = localizedProduct(original, locale); const text = ui[locale];
  const request = locale === "kk" ? `${product.name}, ${product.weight} өнімін қайдан сатып алуға болады?` : `Где купить ${product.name}, ${product.weight}?`;
  const facts = [[text.weight, product.weight], [text.composition, product.specs.composition], [text.storage, product.specs.storage], [text.cooking, product.specs.cookTime], [text.portions, product.specs.servings]];
  return <PageLayout><div className="grid md:grid-cols-2 gap-10 lg:gap-16 mt-7"><div className="rounded-2xl bg-card border border-border p-7 flex items-center justify-center aspect-square"><img {...getResponsiveImage(product.image)} sizes="(min-width:768px) 45vw, 90vw" alt={`${product.name}, ${product.weight}`} fetchPriority="high" decoding="async" className="max-h-full max-w-full object-contain" /></div><div><span className="text-sm text-muted-foreground">{categoryName(product.category, locale)} / ARZU</span><h1 className="font-display text-4xl md:text-5xl mt-4 mb-6">{product.name}</h1><p className="text-xl mb-5">{product.weight}</p><p className="text-muted-foreground leading-relaxed">{product.fullDescription}</p><div className="flex flex-col gap-3 mt-8"><a href={`${contact.whatsappHref}?text=${encodeURIComponent(request)}`} className="btn-primary text-center">{text.buy} ↗</a><a href={`${localPath(locale, "/business/")}?product=${product.slug}`} className="btn-secondary text-center">{text.wholesale} →</a></div></div></div><section className="mt-14"><h2 className="font-display text-3xl mb-6">{locale === "kk" ? "Өнім туралы" : "О продукте"}</h2><dl className="grid md:grid-cols-2 gap-x-10">{facts.filter(([, value]) => value && value !== "—").map(([label, value]) => <div key={label} className="py-5 border-b border-border"><dt className="text-sm text-muted-foreground mb-2">{label}</dt><dd className="leading-relaxed">{value}</dd></div>)}</dl><p className="text-sm text-muted-foreground leading-relaxed mt-6">{text.productNote}</p></section>{product.category !== "Мука" && <section className="mt-12"><h2 className="font-display text-2xl mb-4">{text.recipes}</h2><a href={localPath(locale, product.category === "Жайма" ? "/recipes/beshbarmak/" : product.slug === "lagman-tomato-300" ? "/recipes/lagman/" : "/recipes/")} className="text-primary underline underline-offset-4">{locale === "kk" ? "Өнімді тағамда қолдану" : "Как использовать в блюде"} →</a></section>}</PageLayout>;
}
