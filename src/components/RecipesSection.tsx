import { useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { getResponsiveImage } from "@/lib/responsive-images";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ArrowUpRight, Clock, ChefHat, Users } from "lucide-react";
import { recipes } from "@/data/recipes";
import { localizedRecipe } from "@/lib/localized-content";
import { localPath, ui, useLocale } from "@/lib/locale";
import { CookingModePanel } from "@/components/CookingMode";
import "./CatalogMotion.css";

const RecipesSection = () => {
  const locale = useLocale();
  const text = ui[locale];
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [isCooking, setIsCooking] = useState(false);
  const originalRecipe = recipes.find((recipe) => recipe.slug === selectedSlug);
  const selectedRecipe = originalRecipe ? localizedRecipe(originalRecipe, locale) : null;
  const localizedRecipes = recipes.map((recipe) => localizedRecipe(recipe, locale));
  const reduceMotion = useReducedMotion();
  const previewOpener = useRef<HTMLButtonElement | null>(null);

  return (
    <section id="recipes" className="section-padding bg-muted">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4">
            {locale === "kk" ? "Ас дайындау идеялары" : "Кулинарные идеи"}
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">
            {locale === "kk" ? "Дәстүрлі рецепттер" : "Традиционные рецепты"}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {locale === "kk" ? "Өнімдерімізден қазақтың дәстүрлі және әлем асханаларының рецепттері бойынша дәмді тағамдар дайындаңыз." : "Откройте для себя вкусные способы приготовления нашей продукции с традиционными казахскими и международными рецептами."}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {localizedRecipes.map((recipe, index) => (
            <motion.article
              key={recipe.id}
              initial={false}
              whileInView={reduceMotion ? undefined : { opacity: [0.35, 1], y: [24, 0] }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="catalog-motion__card catalog-motion__recipe group bg-card rounded-2xl overflow-hidden shadow-soft"
            >
              <div className="catalog-motion__recipe-stage relative aspect-square overflow-hidden">
                <img
                  {...getResponsiveImage(recipe.image)}
                  sizes="(min-width: 1280px) 400px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 90vw"
                  alt={recipe.name}
                  loading="lazy"
                  decoding="async"
                  className="catalog-motion__recipe-photo w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />
                <div className="catalog-motion__recipe-caption absolute bottom-4 left-4 right-4">
                  <h3 className="text-2xl font-display font-bold text-card mb-2">
                    <a href={localPath(locale, `/recipes/${recipe.slug}/`)}>{recipe.name}</a>
                  </h3>
                  <div className="flex items-center gap-4 text-sm text-card/80">
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {recipe.cookTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <ChefHat className="w-4 h-4" />
                      {recipe.difficulty}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <ol className="space-y-2 mb-6">
                  {recipe.steps.map((step, stepIndex) => (
                    <li
                      key={stepIndex}
                      className="catalog-motion__recipe-step flex items-start gap-3 text-muted-foreground"
                      style={{ "--step-delay": `${stepIndex * 35}ms` } as CSSProperties}
                    >
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center shrink-0">
                        {stepIndex + 1}
                      </span>
                      <span className="text-sm">{step}</span>
                    </li>
                  ))}
                </ol>
                <Button
                  variant="outline"
                  onClick={(event) => { previewOpener.current = event.currentTarget; setIsCooking(false); setSelectedSlug(recipe.slug); }}
                  className="catalog-motion__button w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground transition-all"
                >
                  {locale === "kk" ? "Толық рецепт" : "Полный рецепт"}
                  <ArrowUpRight className="catalog-motion__button-icon" size={17} aria-hidden="true" />
                </Button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      <Dialog
        open={selectedRecipe !== null}
        onOpenChange={(open) => { if (!open) { setSelectedSlug(null); setIsCooking(false); } }}
      >
        <DialogContent closeLabel={locale === "kk" ? "Жабу" : "Закрыть"} className={`arzu-cooking-preview catalog-motion__dialog catalog-motion__dialog--recipe ${isCooking ? "max-w-5xl" : "max-w-3xl"} max-h-[90vh] overflow-y-auto`} onCloseAutoFocus={(event) => {
          if (previewOpener.current?.isConnected) {
            event.preventDefault();
            previewOpener.current.focus({ preventScroll: true });
          }
        }}>
          {selectedRecipe && (
            <>
              <DialogHeader className="catalog-motion__dialog-heading pr-10">
                <DialogTitle className="text-3xl font-display font-bold text-foreground">
                  {selectedRecipe.name}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground pt-2">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-primary" />
                    {selectedRecipe.cookTime}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ChefHat className="w-4 h-4 text-primary" />
                    {selectedRecipe.difficulty}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-primary" />
                    {selectedRecipe.servings}
                  </span>
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" aria-pressed={isCooking} onClick={() => setIsCooking(!isCooking)} className="h-auto whitespace-normal px-5 py-3">
                  <ChefHat size={18} aria-hidden="true" />{isCooking ? (locale === "kk" ? "Рецептке оралу" : "К обзору рецепта") : (locale === "kk" ? "Қадамдап дайындау" : "Готовить пошагово")}
                </Button>
                <a href={localPath(locale, `/recipes/${selectedRecipe.slug}/`)} className="text-sm text-muted-foreground underline underline-offset-4">{locale === "kk" ? "Рецепт бетін ашу" : "Открыть страницу рецепта"}</a>
              </div>

              {isCooking ? <CookingModePanel key={selectedRecipe.slug} recipe={selectedRecipe} /> : <>
              <p className="text-sm text-muted-foreground">{selectedRecipe.timingNote}</p>

              <div className="catalog-motion__dialog-visual rounded-xl overflow-hidden mt-2">
                <img
                  {...getResponsiveImage(selectedRecipe.image)}
                  sizes="(min-width: 768px) 700px, 90vw"
                  alt={selectedRecipe.name}
                  decoding="async"
                  className="w-full h-64 object-cover"
                />
              </div>

              <div className="catalog-motion__dialog-copy grid md:grid-cols-2 gap-8 mt-4">
                <div>
                  <h4 className="text-xl font-display font-semibold text-foreground mb-4">
                    {text.ingredients}
                  </h4>
                  <ul className="space-y-2">
                    {selectedRecipe.ingredients.map((ingredient, idx) => (
                      <li
                        key={idx}
                        className="catalog-motion__dialog-item flex items-start gap-2 text-sm text-muted-foreground"
                        style={{ "--item-delay": `${160 + idx * 25}ms` } as CSSProperties}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xl font-display font-semibold text-foreground mb-4">
                    {locale === "kk" ? "Дайындау" : "Приготовление"}
                  </h4>
                  <ol className="space-y-3">
                    {selectedRecipe.fullSteps.map((step, idx) => (
                      <li key={idx} className="catalog-motion__dialog-item flex items-start gap-3" style={{ "--item-delay": `${200 + idx * 35}ms` } as CSSProperties}>
                        <span className="w-7 h-7 rounded-full bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-sm text-muted-foreground leading-relaxed">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
              </>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};

export default RecipesSection;
