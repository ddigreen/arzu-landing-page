import { useMemo, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Beef, Download, Flame, Package, Salad, Users, Wheat } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { products } from "@/data/products";
import { recipes } from "@/data/recipes";
import { localizedProduct, localizedRecipe } from "@/lib/localized-content";
import { localPath, useLocale } from "@/lib/locale";
import { getResponsiveImage } from "@/lib/responsive-images";
import { calculateFeastPlan, feastAmount, feastDishes, packageGrams, type FeastDish } from "@/lib/feast-plan";
import "./DastarkhanBuilder.css";
import "./EventCalculator.css";

const copyByLocale = {
  ru: {
    eyebrow: "Дастархан ARZU", title: "Собери свой дастархан", description: "Любимое блюдо, свои люди и нужное количество продуктов. Начните с того, что хотите приготовить.",
    menu: "Что приготовим?", guests: "Количество гостей", minimum: "5 гостей", maximum: "100 гостей", people: "гостей", scene: "Ваш будущий дастархан", sceneNote: "Собираем вкус вместе",
    appetite: "Уровень аппетита", normal: "Обычные порции", large: "Большой аппетит (+50%)", pack: "Выберите фасовку", packageCount: "Упаковок к покупке", spare: "Останется сухого продукта", shopping: "Список к вашему столу", download: "Скачать список покупок", recipe: "Открыть рецепт", pasta: "Сухого продукта нужно",
    extra: "Соль, специи, масло и зелень добавьте по своему вкусу.",
    beshNote: "Ориентировочный расчёт бешбармака: на гостя 150 г сухой жаймы, 300 г мяса, 50 г лука и 100 г картофеля. Картофель можно исключить из своего списка.",
    recipeNote: "Количество рассчитано по рецепту сайта на 4 порции. Овощи и зубчики чеснока округлены вверх. Размер порций и состав можно подстроить под свой вкус.",
    rounding: "Упаковки округляются вверх. В рецепте показаны базовые пропорции; время приготовления зависит от объёма.",
  },
  kk: {
    eyebrow: "ARZU дастарханы", title: "Дастарханды бірге жайайық", description: "Сүйікті тағам, жақын адамдар және қажетті өнім мөлшері. Алдымен не дайындайтыныңызды таңдаңыз.",
    menu: "Не дайындаймыз?", guests: "Қонақ саны", minimum: "5 қонақ", maximum: "100 қонақ", people: "қонақ", scene: "Сіздің болашақ дастарханыңыз", sceneNote: "Дәмді бірге әзірлейміз",
    appetite: "Тәбет деңгейі", normal: "Қалыпты үлес", large: "Тәбеті жоғары (+50%)", pack: "Қаптама түрін таңдаңыз", packageCount: "Сатып алатын қаптама саны", spare: "Қалатын құрғақ өнім", shopping: "Дастарханға қажетті өнімдер", download: "Сатып алу тізімін жүктеу", recipe: "Рецептті ашу", pasta: "Қажетті құрғақ өнім",
    extra: "Тұз, дәмдеуіш, май және көкті талғамыңызға қарай қосыңыз.",
    beshNote: "Бешбармаққа шамамен есеп: әр қонаққа 150 г құрғақ жайма, 300 г ет, 50 г пияз және 100 г картоп. Картопты өз тізіміңізден алып тастауға болады.",
    recipeNote: "Мөлшер сайттағы 4 үлестік рецепт бойынша есептелген. Көкөніс пен сарымсақ тісшелерінің саны жоғары қарай дөңгелектелген. Үлес пен құрамды өз талғамыңызға сай өзгертіңіз.",
    rounding: "Қаптама саны жоғары қарай дөңгелектеледі. Рецептте бастапқы мөлшер көрсетілген; пісіру уақыты тағам көлеміне байланысты.",
  },
} as const;

export default function DastarkhanBuilder() {
  const locale = useLocale();
  const copy = copyByLocale[locale];
  const reduceMotion = useReducedMotion();
  const [dish, setDish] = useState<FeastDish>("beshbarmak");
  const [guests, setGuests] = useState(10);
  const [bigAppetite, setBigAppetite] = useState(false);
  const [packSlug, setPackSlug] = useState("classic-900");
  const [revision, setRevision] = useState(0);
  const config = feastDishes.find((item) => item.slug === dish)!;
  const selectedRecipe = localizedRecipe(recipes.find((item) => item.slug === dish)!, locale);
  const selectedProduct = localizedProduct(products.find((item) => item.slug === packSlug)!, locale);
  const availableProducts = products.filter((item) => config.products.includes(item.slug)).map((item) => localizedProduct(item, locale));
  const plan = useMemo(() => calculateFeastPlan(dish, guests, bigAppetite, packageGrams(selectedProduct.weight)), [dish, guests, bigAppetite, selectedProduct.weight]);
  const note = dish === "beshbarmak" ? copy.beshNote : copy.recipeNote;
  const chooseDish = (slug: FeastDish) => {
    setDish(slug);
    setPackSlug(feastDishes.find((item) => item.slug === slug)!.defaultProduct);
    setRevision((value) => value + 1);
  };
  const download = () => {
    const content = [copy.title, selectedRecipe.name, `${copy.guests}: ${guests}`, bigAppetite ? copy.large : copy.normal, "", `${selectedProduct.name} · ${selectedProduct.weight}: ${plan.packs}`, ...plan.ingredients.map((item) => `${item[locale]}: ${feastAmount(item.amount, item.unit, locale)}`), copy.extra, "", note, copy.rounding].join("\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", content], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `arzu-${dish}-${guests}-${locale}.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const tokenIcons = [Wheat, Beef, Salad, Salad];

  return <section id="calculator" className="arzu-feast section-padding" aria-labelledby="calculator-title">
    <div className="container-wide">
      <header className="feast__heading"><p>{copy.eyebrow}</p><h2 id="calculator-title">{copy.title}</h2><p>{copy.description}</p></header>
      <div className="feast__shell">
        <div className="feast__scene" role="img" aria-label={`${copy.scene}: ${selectedRecipe.name}, ${guests} ${copy.people}, ${plan.packs} × ${selectedProduct.weight}`}>
          <div className="feast__scene-topline"><span>ARZU · {copy.sceneNote}</span><small>{String(feastDishes.findIndex((item) => item.slug === dish) + 1).padStart(2, "0")} / 03</small></div>
          <div className="feast__table" aria-hidden="true">
            <div className="feast__board"><AnimatePresence initial={false} mode="wait"><motion.img key={dish} className="feast__dish-photo" {...getResponsiveImage(selectedRecipe.image)} sizes="(min-width: 900px) 520px, 85vw" alt="" loading="lazy" decoding="async" initial={reduceMotion ? false : { opacity: 0, scale: .94, rotate: -3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={reduceMotion ? undefined : { opacity: 0, scale: 1.03 }} transition={{ duration: reduceMotion ? 0 : .35 }} /></AnimatePresence></div>
            {plan.ingredients.slice(0, 4).map((ingredient, index) => { const Icon = tokenIcons[index]; return <motion.div key={`${dish}-${ingredient.key}`} className="feast__ingredient" data-ingredient-index={index} style={{ "--ingredient-index": index } as CSSProperties} initial={reduceMotion ? false : { opacity: 0, y: 14, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: reduceMotion ? 0 : .35, delay: reduceMotion ? 0 : .08 * index }}><Icon size={19} /><span>{ingredient[locale]}<strong>{feastAmount(ingredient.amount, ingredient.unit, locale)}</strong></span></motion.div>; })}
            <motion.img key={packSlug} className="feast__scene-pack" {...getResponsiveImage(selectedProduct.image)} sizes="170px" alt="" loading="lazy" decoding="async" initial={reduceMotion ? false : { opacity: 0, x: 20, rotate: 8 }} animate={{ opacity: 1, x: 0, rotate: -7 }} transition={{ duration: reduceMotion ? 0 : .45 }} />
          </div>
          <div className="feast__scene-caption"><h3>{selectedRecipe.name}</h3><small>{guests} {copy.people} · {selectedProduct.name}</small></div>
        </div>

        <div className="feast__controls">
          <p className="feast__label" id="feast-menu-label">{copy.menu}</p>
          <div className="feast__dishes" role="group" aria-labelledby="feast-menu-label">{feastDishes.map((item) => <button type="button" key={item.slug} aria-pressed={dish === item.slug} onClick={() => chooseDish(item.slug)}>{localizedRecipe(recipes.find((recipe) => recipe.slug === item.slug)!, locale).name}</button>)}</div>
          <div className="feast__guests"><label htmlFor="feast-guests"><Users size={18} aria-hidden="true" />{copy.guests}</label><output id="feast-guests" key={revision} className="arzu-calculator__number">{guests}</output></div>
          <Slider className="feast__slider py-4" value={[guests]} min={5} max={100} step={1} thumbLabel={copy.guests} onValueChange={([value]) => setGuests(value)} onValueCommit={() => setRevision((value) => value + 1)} />
          <div className="feast__bounds"><span>{copy.minimum}</span><span>{copy.maximum}</span></div>
          <div className="feast__appetite"><div><Flame size={19} aria-hidden="true" /><span><strong>{copy.appetite}</strong><small>{bigAppetite ? copy.large : copy.normal}</small></span></div><button type="button" role="switch" aria-label={copy.appetite} aria-checked={bigAppetite} onClick={() => { setBigAppetite((value) => !value); setRevision((value) => value + 1); }}><motion.span animate={{ x: bigAppetite ? 26 : 0 }} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 28 }} /></button></div>
          <div className="feast__pack"><img {...getResponsiveImage(selectedProduct.image)} sizes="90px" alt={selectedProduct.name} loading="lazy" decoding="async" /><div className="feast__pack-copy"><label htmlFor="feast-pack">{copy.pack}</label><select id="feast-pack" value={packSlug} onChange={(event) => { setPackSlug(event.target.value); setRevision((value) => value + 1); }}>{availableProducts.map((item) => <option key={item.slug} value={item.slug}>{item.name} · {item.weight}</option>)}</select><p className="feast__pack-total"><strong key={revision} className="arzu-calculator__number">{plan.packs}</strong><span>{copy.packageCount} · {selectedProduct.weight}</span></p><small>{copy.pasta}: {feastAmount(plan.pastaGrams, "g", locale)}{plan.spareGrams > 0 && <> · {copy.spare}: {feastAmount(plan.spareGrams, "g", locale)}</>}</small></div></div>
          <div className="feast__shopping"><h3>{copy.shopping}</h3><dl>{plan.ingredients.map((ingredient) => <div key={ingredient.key}><dt>{ingredient[locale]}</dt><dd>{feastAmount(ingredient.amount, ingredient.unit, locale)}</dd></div>)}</dl><p>{copy.extra}</p></div>
          <p className="feast__note">{note} {copy.rounding}</p>
          <div className="feast__actions"><Button type="button" onClick={download}><Download size={17} aria-hidden="true" />{copy.download}</Button><a href={localPath(locale, `/recipes/${dish}/`)}>{copy.recipe}<ArrowRight size={17} aria-hidden="true" /></a></div>
        </div>
      </div>
    </div>
  </section>;
}
