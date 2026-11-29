import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Wheat, Cog, FlaskConical, CheckCircle2, PackageCheck, type LucideIcon } from "lucide-react";
import { useLocale } from "@/lib/locale";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import "./ProductionTimeline.css";

const timelineStepsByLocale = {
  ru: [
    { icon: Wheat, title: "Пшеничное сырьё", description: "Основа для жаймы, лапши и других макаронных изделий", animation: "wheat" },
    { icon: Cog, title: "Производство", description: "Подготовка теста и формование изделий", animation: "gear" },
    { icon: FlaskConical, title: "Контроль качества", description: "Внимание к продукту на этапах производства", animation: "quality" },
    { icon: PackageCheck, title: "Упаковка", description: "Фасовки для семейного стола и профессиональной кухни", animation: "package" },
  ],
  kk: [
    { icon: Wheat, title: "Бидай шикізаты", description: "Жайма, кеспе және басқа да макарон өнімдерінің негізі", animation: "wheat" },
    { icon: Cog, title: "Өндіріс", description: "Қамыр дайындау және өнімдерге пішін беру", animation: "gear" },
    { icon: FlaskConical, title: "Сапаны бақылау", description: "Өндіріс кезеңдерінде өнімге көңіл бөлу", animation: "quality" },
    { icon: PackageCheck, title: "Қаптау", description: "Отбасылық дастархан мен кәсіби асүйге арналған қаптамалар", animation: "package" },
  ],
};

const content = {
  ru: {
    eyebrow: "От поля до стола",
    title: "Наш стандарт качества",
    description: "От золотых полей до вашей кухни — каждый этап создан с заботой",
  },
  kk: {
    eyebrow: "Алқаптан дастарханға дейін",
    title: "Біздің сапа стандартымыз",
    description: "Алтын алқаптан асүйіңізге дейін — әр кезеңде қамқорлық бар",
  },
};

type ProductionStep = { icon: LucideIcon; title: string; description: string; animation: string };

function ProductionStage({ step, index, active, complete, reduceMotion, stageRef }: {
  step: ProductionStep;
  index: number;
  active: boolean;
  complete: boolean;
  reduceMotion: boolean;
  stageRef: (element: HTMLLIElement | null) => void;
}) {
  const { ref, isVisible } = useScrollAnimation(.2);
  const Icon = step.icon;
  const isEven = index % 2 === 0;

  return (
    <li ref={stageRef} className={`arzu-production__stage${active ? " is-active" : ""}${complete ? " is-complete" : ""}${isVisible ? " is-revealed" : ""}`}>
      <div className="arzu-production__node" aria-hidden="true">
        <div className="arzu-production__node-core">
          <Icon className={`arzu-production__icon arzu-production__icon--${step.animation}`} />
        </div>
      </div>

      <div ref={ref} className="arzu-production__column">
        <motion.div
          initial={false}
          animate={{ opacity: isVisible ? 1 : 0, x: isVisible || reduceMotion ? 0 : isEven ? -24 : 24 }}
          transition={{ duration: reduceMotion ? 0 : .55, ease: [.22, .7, .2, 1] }}
        >
          <article className="arzu-production__card" aria-current={active ? "step" : undefined}>
            <div className="arzu-production__card-heading">
              <span className="arzu-production__number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-xl text-foreground">{step.title}</h3>
            </div>
            <p className="text-muted-foreground">{step.description}</p>
          </article>
        </motion.div>
      </div>
    </li>
  );
}

const ProductionTimeline = () => {
  const reduceMotion = Boolean(useReducedMotion());
  const locale = useLocale();
  const copy = content[locale];
  const timelineSteps = timelineStepsByLocale[locale];
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const stageRefs = useRef<Array<HTMLLIElement | null>>([]);
  const thresholdsRef = useRef([.05, .35, .65, .95]);
  const [activeStep, setActiveStep] = useState(-1);
  const [isComplete, setIsComplete] = useState(false);
  // The fill tip follows a reading line at 75% of the viewport height, so each stage
  // (and the final checkmark) lights up as soon as it is comfortably on screen.
  // Stages switch on the raw scroll position, so they never lag behind a fast scroll;
  // the gold line only gets a short, stiff spring to smooth out wheel steps.
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start 75%", "end 75%"] });
  const lineProgress = useSpring(scrollYProgress, { stiffness: 600, damping: 50, mass: .4, restDelta: .001 });
  const lineHeight = useTransform(lineProgress, [0, 1], ["0%", "100%"]);
  const syncActiveStep = useCallback((value: number) => {
    const nextStep = thresholdsRef.current.reduce((selected, threshold, index) => value >= threshold ? index : selected, -1);
    setActiveStep((current) => current === nextStep ? current : nextStep);
    setIsComplete(value >= .995);
  }, []);

  useMotionValueEvent(scrollYProgress, "change", syncActiveStep);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const measureStages = () => {
      const lineLength = lineRef.current?.offsetHeight || container.offsetHeight;
      if (!lineLength) return;
      // The gold line and active card share each actual node's position, including
      // changes caused by wrapping Russian/Kazakh copy or loading the display font.
      thresholdsRef.current = stageRefs.current.map((stage) => stage ? (stage.offsetTop + stage.offsetHeight / 2) / lineLength : 1);
      syncActiveStep(scrollYProgress.get());
    };
    measureStages();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measureStages);
      observer.observe(container);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", measureStages);
    return () => window.removeEventListener("resize", measureStages);
  }, [scrollYProgress, syncActiveStep, locale]);

  const currentStep = reduceMotion ? timelineSteps.length - 1 : activeStep;

  return (
    <section id="production" className="arzu-production section-padding bg-muted/30 overflow-hidden" aria-labelledby="production-title">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium mb-4">{copy.eyebrow}</span>
          <h2 id="production-title" className="font-display text-4xl md:text-5xl text-foreground mb-4">{copy.title}</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{copy.description}</p>
        </div>

        <div ref={containerRef} className="arzu-production__timeline relative max-w-3xl mx-auto">
          <div ref={lineRef} className="arzu-production__line" aria-hidden="true">
            <motion.div className="arzu-production__line-fill" style={{ height: reduceMotion ? "100%" : lineHeight }} />
          </div>
          <ol className="arzu-production__stages">
            {timelineSteps.map((step, index) => (
              <ProductionStage key={step.title} step={step} index={index} active={index === currentStep} complete={index < currentStep} reduceMotion={reduceMotion} stageRef={(element) => { stageRefs.current[index] = element; }} />
            ))}
          </ol>
          <div className={`arzu-production__endpoint${isComplete || reduceMotion ? " is-complete" : ""}`} aria-hidden="true">
            <div className="arzu-production__endpoint-core"><CheckCircle2 /></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductionTimeline;
