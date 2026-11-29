import { useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { getResponsiveImage } from "@/lib/responsive-images";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { productCategories, products, type Product } from "@/data/products";
import { categoryName, localizedProduct } from "@/lib/localized-content";
import { localPath, ui, useLocale } from "@/lib/locale";
import "./CatalogMotion.css";
import ProductPreview from "./ProductPreview";

const categories: ("all" | Product["category"])[] = ["all", ...productCategories];
const kazakhBadges: Record<string, string> = {
  "Хит продаж": "Көп сатылатын",
  "Семейная": "Отбасылық",
  "Премиум": "Премиум",
  "Опт": "Көтерме",
  "Традиционная": "Дәстүрлі",
  "24 порции": "24 үлес",
  "С томатом": "Қызанақ қосылған",
  "Классика": "Классика",
  "Тальятелле": "Тальятелле",
  "Высший сорт": "Жоғары сұрып",
  "Первый сорт": "Бірінші сұрып",
  "Новинка": "Жаңа өнім",
  "По-домашнему": "Үйдегідей",
  "Итальянская технология": "Италиялық технология",
};

const INITIAL_VISIBLE = 6;
const ProductsSection = () => {
  const locale = useLocale();
  const text = ui[locale];
  const [activeCategory, setActiveCategory] = useState<"all" | Product["category"]>("all");
  const [showAll, setShowAll] = useState(false);
  const reduceMotion = useReducedMotion();

  const filteredProducts = (activeCategory === "all"
    ? products
    : products.filter((p) => p.category === activeCategory))
    .map((product) => localizedProduct(product, locale));

  const visibleProducts = showAll ? filteredProducts : filteredProducts.slice(0, INITIAL_VISIBLE);
  const hasMore = filteredProducts.length > INITIAL_VISIBLE;

  return (
    <ProductPreview>{({ activeSlug, openProduct, registerPack }) => <section id="products" className="section-padding bg-background">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4">
            {locale === "kk" ? "Біздің өнімдер" : "Наша продукция"}
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">
            {text.catalogue}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            {locale === "kk" ? "Үй тағамдары мен мол дастарқанға арналған жайма, кеспе, макарон және бидай ұны." : "Жайма, лапша, макароны и пшеничная мука для домашней кухни и большого дастархана."}
          </p>

          <LayoutGroup id="arzu-catalog-filter">
            <div className="catalog-motion__categories flex flex-wrap justify-center gap-3" role="group" aria-label={text.products}>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => { setActiveCategory(cat); setShowAll(false); }}
                  className="catalog-motion__category px-5 py-2 rounded-full text-sm font-medium"
                >
                  {activeCategory === cat && <motion.span className="catalog-motion__category-indicator" layoutId="selected-category" initial={false} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }} />}
                  <span className="catalog-motion__category-label">{cat === "all" ? text.all : categoryName(cat, locale)}</span>
                </button>
              ))}
            </div>
          </LayoutGroup>
        </div>

        <div className="catalog-motion__grid grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {visibleProducts.map((product, index) => (
            <motion.article
              key={product.id}
              layout={reduceMotion ? false : "position"}
              initial={false}
              whileInView={reduceMotion ? undefined : { opacity: [0.35, 1], y: [24, 0] }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.5, delay: (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1], layout: { duration: 0.36, delay: 0 } }}
              className={`catalog-motion__card catalog-motion__product group bg-card rounded-2xl overflow-hidden shadow-soft${activeSlug === product.slug ? " is-preview-source" : ""}`}
            >
              <div className="catalog-motion__product-stage relative aspect-square overflow-hidden bg-muted flex items-center justify-center p-6">
                <button type="button" className="product-transition__image-opener" aria-label={`${text.details}: ${product.name}`} aria-haspopup="dialog" aria-expanded={activeSlug === product.slug} aria-controls="product-preview-dialog" onClick={(event) => openProduct(product.slug, event.currentTarget)}><img
                  ref={(element) => registerPack(product.slug, element)}
                  {...getResponsiveImage(product.image)}
                  sizes="(min-width: 1280px) 360px, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  className="catalog-motion__pack product-transition__source-pack max-w-full max-h-full object-contain"
                /></button>
                <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                  {product.badges.map((badge) => (
                    <Badge
                      key={badge}
                      className="bg-primary text-primary-foreground font-medium px-3 py-1"
                    >
                      {locale === "kk" ? kazakhBadges[badge] || badge : badge}
                    </Badge>
                  ))}
                </div>
                {product.featured && (
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-secondary text-secondary-foreground font-medium px-3 py-1">
                      {locale === "kk" ? "Танымал" : "Популярное"}
                    </Badge>
                  </div>
                )}
                <div className="catalog-motion__weight absolute bottom-4 right-4">
                  <Badge className="bg-card/90 text-foreground font-bold px-4 py-2 text-lg backdrop-blur-sm">
                    {product.weight}
                  </Badge>
                </div>
              </div>

              <div className="p-6">
                <h3 className="text-xl font-display font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                  <a href={localPath(locale, `/products/${product.slug}/`)}>{product.name}</a>
                </h3>
                <p className="text-muted-foreground mb-4 line-clamp-2">
                  {product.description}
                </p>
                <Button
                  variant="outline"
                  className="catalog-motion__button w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all"
                  aria-haspopup="dialog"
                  aria-expanded={activeSlug === product.slug}
                  aria-controls="product-preview-dialog"
                  onClick={(event) => openProduct(product.slug, event.currentTarget)}
                >
                  {locale === "kk" ? "Толығырақ білу" : "Узнать больше"}
                  <ArrowUpRight className="catalog-motion__button-icon" size={17} aria-hidden="true" />
                </Button>
              </div>
            </motion.article>
          ))}
        </div>

        {hasMore && !showAll && (
          <div className="text-center mt-10">
            <Button
              variant="outline"
              size="lg"
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all px-8"
              onClick={() => setShowAll(true)}
            >
              {locale === "kk" ? "Тағы көрсету" : "Показать ещё"}
            </Button>
          </div>
        )}
        <a href={localPath(locale, "/products/")} className="block mt-8 text-center text-primary underline underline-offset-4">{locale === "kk" ? "Толық каталогты ашу" : "Открыть весь каталог"} →</a>
      </div>


    </section>}</ProductPreview>
  );
};

export default ProductsSection;
