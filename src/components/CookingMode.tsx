import { useEffect, useId, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, CheckCheck, ChefHat, ListChecks, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Recipe } from "@/data/recipes";
import { useLocale } from "@/lib/locale";
import "./CookingMode.css";

const copyByLocale = {
  ru: {
    start: "Готовить пошагово", mode: "Готовим вместе", description: "Один шаг за раз. Отмечайте готовое — ингредиенты всегда под рукой.",
    ingredients: "Ингредиенты", hideIngredients: "Скрыть ингредиенты", ingredientsHint: "Отмечайте продукты, которые уже подготовили.",
    progress: "Выполнено", of: "из", step: "Шаг", previous: "Назад", next: "Следующий шаг", done: "Шаг выполнен", markDone: "Отметить выполненным",
    restart: "Начать заново", close: "Закрыть режим приготовления", showStep: "Показать шаг", completion: "Всё готово. Приятного аппетита!",
    saved: "Прогресс сохраняется в этой вкладке.",
  },
  kk: {
    start: "Қадамдап дайындау", mode: "Бірге дайындайық", description: "Әрекеттерді ретімен орындап, дайын қадамдарды белгілеңіз. Қажетті өнімдер әрдайым қолжетімді.",
    ingredients: "Қажетті өнімдер", hideIngredients: "Өнімдер тізімін жасыру", ingredientsHint: "Дайындап қойған өнімдерді белгілеңіз.",
    progress: "Орындалды", of: "/", step: "Қадам", previous: "Артқа", next: "Келесі қадам", done: "Қадам орындалды", markDone: "Орындалды деп белгілеу",
    restart: "Қайта бастау", close: "Дайындау режимін жабу", showStep: "Қадамды көрсету", completion: "Барлығы дайын. Асыңыз дәмді болсын!",
    saved: "Ілгерілеу осы қойындыда сақталады.",
  },
} as const;

type CookingProgress = { step: number; completed: boolean[]; ingredients: boolean[]; stepCount: number; ingredientCount: number };

function validChecklist(value: unknown, length: number): value is boolean[] {
  return Array.isArray(value) && value.length === length && value.every((item) => typeof item === "boolean");
}

export function CookingModePanel({ recipe }: { recipe: Recipe }) {
  const locale = useLocale();
  const copy = copyByLocale[locale];
  const reduceMotion = useReducedMotion();
  const ingredientId = useId();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [completed, setCompleted] = useState<boolean[]>(() => recipe.fullSteps.map(() => false));
  const [preparedIngredients, setPreparedIngredients] = useState<boolean[]>(() => recipe.ingredients.map(() => false));
  const [ingredientsOpen, setIngredientsOpen] = useState(false);
  const [storageReady, setStorageReady] = useState(false);
  const storageKey = `arzu-cooking-v1:${recipe.slug}`;
  const completedCount = completed.filter(Boolean).length;
  const isFinished = completedCount === recipe.fullSteps.length;

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      if (saved && typeof saved === "object") {
        const progress = saved as Partial<CookingProgress>;
        if (progress.stepCount === recipe.fullSteps.length && progress.ingredientCount === recipe.ingredients.length
          && typeof progress.step === "number" && Number.isInteger(progress.step) && progress.step >= 0 && progress.step < recipe.fullSteps.length
          && validChecklist(progress.completed, recipe.fullSteps.length) && validChecklist(progress.ingredients, recipe.ingredients.length)) {
          setStep(progress.step);
          setCompleted(progress.completed);
          setPreparedIngredients(progress.ingredients);
        }
      }
    } catch { /* Cooking still works when tab storage is unavailable. */ }
    setStorageReady(true);
  }, [storageKey, recipe.fullSteps.length, recipe.ingredients.length]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      const progress: CookingProgress = { step, completed, ingredients: preparedIngredients, stepCount: recipe.fullSteps.length, ingredientCount: recipe.ingredients.length };
      sessionStorage.setItem(storageKey, JSON.stringify(progress));
    } catch { /* Keep progress in component state if storage is unavailable. */ }
  }, [step, completed, preparedIngredients, storageKey, storageReady, recipe.fullSteps.length, recipe.ingredients.length]);

  const goToStep = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
  };
  const restart = () => {
    setDirection(-1);
    setStep(0);
    setCompleted(recipe.fullSteps.map(() => false));
    setPreparedIngredients(recipe.ingredients.map(() => false));
  };

  return <div className="arzu-cooking">
    <div className="arzu-cooking__intro">
      <div><p className="arzu-cooking__eyebrow"><ChefHat size={16} aria-hidden="true" />{copy.mode}</p><p className="arzu-cooking__description">{copy.description}</p></div>
      <button type="button" className="arzu-cooking__restart" onClick={restart}><RotateCcw size={15} aria-hidden="true" />{copy.restart}</button>
    </div>
    <div className="arzu-cooking__progress-heading"><span>{copy.progress}</span><strong>{completedCount} {copy.of} {recipe.fullSteps.length}</strong></div>
    <div className="arzu-cooking__progress" role="progressbar" aria-label={copy.progress} aria-valuemin={0} aria-valuemax={recipe.fullSteps.length} aria-valuenow={completedCount} aria-valuetext={`${completedCount} ${copy.of} ${recipe.fullSteps.length}`}><span style={{ transform: `scaleX(${completedCount / recipe.fullSteps.length})` }} /></div>
    <button type="button" className="arzu-cooking__ingredient-toggle" aria-expanded={ingredientsOpen} aria-controls={ingredientId} onClick={() => setIngredientsOpen(!ingredientsOpen)}><ListChecks size={18} aria-hidden="true" />{ingredientsOpen ? copy.hideIngredients : copy.ingredients}<span>{recipe.ingredients.length}</span></button>

    <div className="arzu-cooking__layout">
      <aside id={ingredientId} className="arzu-cooking__ingredients" data-open={ingredientsOpen}>
        <h3>{copy.ingredients}</h3><p>{copy.ingredientsHint}</p>
        <ul>{recipe.ingredients.map((ingredient, index) => <li key={ingredient}><label className={preparedIngredients[index] ? "is-prepared" : undefined}><input type="checkbox" checked={preparedIngredients[index]} onChange={() => setPreparedIngredients((current) => current.map((value, item) => item === index ? !value : value))} /><span>{ingredient}</span></label></li>)}</ul>
      </aside>
      <div className="arzu-cooking__workspace">
        <div className="arzu-cooking__step-rail" role="group" aria-label={locale === "kk" ? "Дайындау қадамдары" : "Шаги приготовления"}>{recipe.fullSteps.map((_, index) => <button key={index} type="button" data-active={step === index} data-done={completed[index]} aria-current={step === index ? "step" : undefined} aria-label={`${copy.showStep} ${index + 1}`} onClick={() => goToStep(index)}>{completed[index] ? <Check size={17} aria-hidden="true" /> : String(index + 1).padStart(2, "0")}</button>)}</div>
        <div className="arzu-cooking__step-stage" aria-live="polite" aria-atomic="true">
          <AnimatePresence initial={false} mode="wait" custom={direction}>
            <motion.article key={step} className="arzu-cooking__step" custom={direction} initial={reduceMotion ? false : { opacity: 0, x: direction * 14 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: direction * -10 }} transition={{ duration: reduceMotion ? 0 : .18 }}>
              <p className="arzu-cooking__step-label">{copy.step} <strong>{String(step + 1).padStart(2, "0")}</strong><span>/ {String(recipe.fullSteps.length).padStart(2, "0")}</span></p>
              <h3>{recipe.fullSteps[step]}</h3>
            </motion.article>
          </AnimatePresence>
        </div>
        <label className={`arzu-cooking__complete-step${completed[step] ? " is-done" : ""}`}><input type="checkbox" checked={completed[step]} onChange={() => setCompleted((current) => current.map((value, index) => index === step ? !value : value))} /><span>{completed[step] ? copy.done : copy.markDone}</span><Check size={20} aria-hidden="true" /></label>
        <div className="arzu-cooking__navigation"><button type="button" disabled={step === 0} onClick={() => goToStep(step - 1)}><ArrowLeft size={17} aria-hidden="true" />{copy.previous}</button><button type="button" disabled={step === recipe.fullSteps.length - 1} onClick={() => goToStep(step + 1)}>{copy.next}<ArrowRight size={17} aria-hidden="true" /></button></div>
        {isFinished && <div className="arzu-cooking__finished" role="status"><CheckCheck size={23} aria-hidden="true" /><p>{copy.completion}</p></div>}
        <p className="arzu-cooking__saved">{copy.saved}</p>
      </div>
    </div>
  </div>;
}

export default function CookingMode({ recipe }: { recipe: Recipe }) {
  const locale = useLocale();
  const copy = copyByLocale[locale];
  return <Dialog.Root>
    <Dialog.Trigger asChild><Button type="button" className="h-auto whitespace-normal gap-2 px-5 py-3"><ChefHat size={18} aria-hidden="true" />{copy.start}</Button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="arzu-cooking-dialog__overlay" /><Dialog.Content className="arzu-cooking-dialog__content">
      <header className="arzu-cooking-dialog__header"><div><p>ARZU · {copy.mode}</p><Dialog.Title>{recipe.name}</Dialog.Title><Dialog.Description>{recipe.servings} · {recipe.cookTime}</Dialog.Description></div><Dialog.Close className="arzu-cooking-dialog__close" aria-label={copy.close}><X size={21} aria-hidden="true" /></Dialog.Close></header>
      <div className="arzu-cooking-dialog__body"><CookingModePanel key={recipe.slug} recipe={recipe} /></div>
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}
