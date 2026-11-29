import { useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { productCategories, products, type ProductCategory } from "@/data/products";
import { localizedProduct, categoryName } from "@/lib/localized-content";
import { getResponsiveImage } from "@/lib/responsive-images";
import { localPath, ui, useLocale } from "@/lib/locale";
import ProductPreview from "./ProductPreview";
import "./CatalogMotion.css";

export default function CatalogGrid({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const locale = useLocale();
  const text = ui[locale];
  const reduceMotion = useReducedMotion();
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const [category, setCategory] = useState("all");
  const shown = products.filter((product) => category === "all" || product.category === category);
  return <ProductPreview>{({ activeSlug, openProduct, registerPack }) => <>
    <LayoutGroup id="arzu-full-catalog-filter">
      <div className="flex flex-wrap gap-3 my-8" role="group" aria-label={text.products}>
        {["all", ...productCategories].map((value) => <button type="button" key={value} aria-pressed={category === value} onClick={() => setCategory(value)} className="catalog-motion__category px-5 py-3 rounded-full">
          {category === value && <motion.span className="catalog-motion__category-indicator" layoutId="selected-category" initial={false} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }} />}
          <span className="catalog-motion__category-label">{value === "all" ? text.all : categoryName(value as ProductCategory, locale)}</span>
        </button>)}
      </div>
    </LayoutGroup>
    <p className="text-sm text-muted-foreground mb-5" aria-live="polite">{locale === "kk" ? "Өнім саны" : "Позиций"}: {shown.length}</p>
    <div className="catalog-motion__grid grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {shown.map((original, index) => {
        const product = localizedProduct(original, locale);
        return <motion.article key={product.slug} layout={reduceMotion ? false : "position"} initial={false} whileInView={reduceMotion ? undefined : { opacity: [.4, 1], y: [20, 0] }} viewport={{ once: true, amount: .12 }} transition={{ duration: .45, delay: (index % 3) * .06, layout: { duration: .36, delay: 0 } }} className={`catalog-motion__card catalog-motion__product bg-card rounded-2xl border border-border overflow-hidden flex flex-col${activeSlug === product.slug ? " is-preview-source" : ""}`}>
          <div className="catalog-motion__product-stage relative aspect-square bg-muted/40 p-6 flex items-center justify-center">
            <button type="button" className="product-transition__image-opener" aria-label={`${text.details}: ${product.name}`} aria-haspopup="dialog" aria-expanded={activeSlug === product.slug} aria-controls="product-preview-dialog" onClick={(event) => openProduct(product.slug, event.currentTarget)}>
              <img ref={(element) => registerPack(product.slug, element)} {...getResponsiveImage(product.image)} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw" alt={`${product.name}, ${product.weight}`} loading="lazy" decoding="async" className="catalog-motion__pack product-transition__source-pack max-w-full max-h-full object-contain" />
            </button>
          </div>
          <div className="p-6 flex flex-col flex-1">
            <span className="text-sm text-muted-foreground">{categoryName(product.category, locale)} · {product.weight}</span>
            <Heading className="font-display text-2xl my-3"><a href={localPath(locale, `/products/${product.slug}/`)} className="hover:underline">{product.name}</a></Heading>
            <p className="text-muted-foreground mb-6 leading-relaxed">{product.description}</p>
            <button type="button" className="catalog-motion__button btn-secondary mt-auto inline-flex items-center justify-between gap-3" aria-haspopup="dialog" aria-expanded={activeSlug === product.slug} aria-controls="product-preview-dialog" onClick={(event) => openProduct(product.slug, event.currentTarget)}>{text.details}<ArrowUpRight size={18} className="catalog-motion__button-icon" aria-hidden="true" /></button>
          </div>
        </motion.article>;
      })}
    </div>
  </>}</ProductPreview>;
}
