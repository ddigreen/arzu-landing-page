import { Lightbulb, TrendingUp, Monitor, Globe } from "lucide-react";
import AnimatedCounter from "@/components/AnimatedCounter";
import { useLocale } from "@/lib/locale";

const strategies = [
  {
    icon: Lightbulb,
    title: "Инновационные технологии",
    description: "Передовые методы производства для высшего качества",
    titleKk: "Инновациялық технологиялар",
    descriptionKk: "Жоғары сапаға арналған озық өндіріс әдістері",
  },
  {
    icon: TrendingUp,
    title: "Расширение рынков",
    description: "Рост ассортимента и охвата рынков сбыта",
    titleKk: "Нарықты кеңейту",
    descriptionKk: "Өнім түрлері мен өткізу нарықтарын кеңейту",
  },
  {
    icon: Monitor,
    title: "Электронный контроль качества",
    description: "Цифровой мониторинг для стабильного результата",
    titleKk: "Сапаны электрондық бақылау",
    descriptionKk: "Тұрақты нәтижеге арналған цифрлық бақылау",
  },
  {
    icon: Globe,
    title: "Международное присутствие",
    description: "Участие в международных выставках",
    titleKk: "Халықаралық нарық",
    descriptionKk: "Халықаралық көрмелерге қатысу",
  },
];

const stats = [
  { value: 20, suffix: "+", label: "Лет опыта", labelKk: "Жылдық тәжірибе" },
  { value: 50, suffix: "+", label: "Продуктов", labelKk: "Өнім түрі" },
  { value: 100, suffix: "+", label: "Партнёров", labelKk: "Серіктес" },
  { value: 4, suffix: "", label: "Стандарта в профиле экспортёра", labelKk: "Экспорттаушы профиліндегі стандарт" },
];

const StrategySection = () => {
  const isKazakh = useLocale() === "kk";
  return (
    <section id="strategy" className="section-padding">
      <div className="container-wide">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4 bg-primary/10 px-4 py-1 rounded-full">
              {isKazakh ? "Біздің ұстаным" : "Наш подход"}
            </span>
            <h2 className="text-4xl md:text-5xl font-display font-bold text-card mb-6">
              {isKazakh ? "Стратегия және саясат" : "Стратегия и политика"}
            </h2>
            <p className="text-lg text-card/80 mb-8">
              {isKazakh ? "Біздің маркетингтік ұстанымымыз қарапайым:" : "Наша маркетинговая философия проста:"}{" "}
              <strong className="text-card">
                {isKazakh ? "«Сапа және тағы да сапа»" : "«Качество и ещё раз качество»"}
              </strong>{" "}
              {isKazakh ? "— сапаны төмендетпей, әркімге қолжетімді баға ұсыну." : "— доступные цены для каждого без компромиссов в качестве."}
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              {strategies.map((strategy, index) => (
                <div
                  key={strategy.title}
                  className="flex items-start gap-4"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <strategy.icon className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-card mb-1">
                      {isKazakh ? strategy.titleKk : strategy.title}
                    </h3>
                    <p className="text-sm text-card/70">
                      {isKazakh ? strategy.descriptionKk : strategy.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="bg-card/10 backdrop-blur-sm rounded-2xl p-5 sm:p-8 shadow-soft text-center card-hover border border-card/20"
              >
                <div className="text-4xl sm:text-5xl font-display font-bold text-primary mb-2">
                  <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-card/80 break-words">{isKazakh ? stat.labelKk : stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default StrategySection;
