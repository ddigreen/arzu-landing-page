import {
  Calendar,
  Award,
  Cpu,
  MapPin,
  Shield,
  Trophy,
} from "lucide-react";
import { contact } from "@/config/contact";
import { ui, useLocale } from "@/lib/locale";

const featuresByLocale = {
  ru: [
    {
      icon: Calendar,
      title: "Основана в 2002 году",
      description:
        "Более 20 лет опыта в производстве высококачественных макаронных изделий для казахстанских семей.",
    },
    {
      icon: Cpu,
      title: "Современные технологии",
      description:
        "Итальянское оборудование последнего поколения в сочетании с традиционными рецептами.",
    },
    {
      icon: Award,
      title: "Признанное качество",
      description:
        "ТОО «Та-Мак» отмечено на конкурсе-выставке «Лучший товар Казахстана» в 2015 году.",
    },
  ],
  kk: [
    {
      icon: Calendar,
      title: "2002 жылы құрылған",
      description:
        "Қазақстандық отбасыларға арналған сапалы макарон өнімдерін өндіруде 20 жылдан астам тәжірибе.",
    },
    {
      icon: Cpu,
      title: "Заманауи технологиялар",
      description:
        "Дәстүрлі рецептуралармен үйлескен соңғы буын италиялық жабдықтар.",
    },
    {
      icon: Award,
      title: "Мойындалған сапа",
      description:
        "«Та-Мак» ЖШС 2015 жылы «Қазақстанның үздік тауары» көрме-байқауында марапатталған.",
    },
  ],
};

const content = {
  ru: {
    eyebrow: "О компании ТОО «Та-Мак»",
    title: "Качество, которому доверяют",
    description:
      "ТОО «Та-Мак» — ведущий производитель макаронных изделий в Казахстане. Фабрика «Арзу-Астау» основана в 2002 году и входит в группу компаний «Та-Мак». Наша миссия — сохранять народные традиции, создавая качественный продукт по доступной цене.",
    details: "Реквизиты компании",
    address: "Адрес:",
    region: "Республика Казахстан, Жамбылская обл.,",
    phone: "Телефон:",
    founded: "Год основания:",
    standards: "Стандарты и награды",
    standardsIntro: "Стандарты, перечисленные в",
    exporter: "официальном профиле экспортёра",
    documents: "Актуальные документы предоставляются по запросу.",
    awardIntro: "Лауреат конкурса-выставки",
    award: "«Лучший товар Казахстана»",
    awardYear: "2015 год.",
  },
  kk: {
    eyebrow: "«Та-Мак» ЖШС туралы",
    title: "Сенімге ие сапа",
    description:
      "«Та-Мак» ЖШС — Қазақстандағы макарон өнімдерін өндіруші кәсіпорын. «Арзу-Астау» фабрикасы 2002 жылы құрылған және «Та-Мак» компаниялар тобына кіреді. Біздің мақсатымыз — қолжетімді бағамен сапалы өнім жасап, халықтың дәстүрін сақтау.",
    details: "Компания деректемелері",
    address: "Мекенжай:",
    region: "Қазақстан Республикасы, Жамбыл облысы,",
    phone: "Телефон:",
    founded: "Құрылған жылы:",
    standards: "Стандарттар мен марапаттар",
    standardsIntro: "Стандарттар туралы мәлімет",
    exporter: "экспорттаушының ресми парақшасында берілген",
    documents: "Өзекті құжаттар сұрау бойынша ұсынылады.",
    awardIntro: "Көрме-байқаудың лауреаты —",
    award: "«Қазақстанның үздік тауары»",
    awardYear: "2015 жыл.",
  },
};

const certificates = [
  "ISO 9001-2009",
  "ISO 22000-2005",
  "MS 1500-2004",
];

const AboutSection = () => {
  const locale = useLocale();
  const copy = content[locale];
  const features = featuresByLocale[locale];

  return (
    <section id="about" className="section-padding bg-muted">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4">
            {copy.eyebrow}
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">
            {copy.title}
          </h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            {copy.description}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group bg-card rounded-2xl p-8 shadow-soft card-hover"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <feature.icon className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-xl font-display font-semibold text-foreground mb-3">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="bg-card rounded-2xl p-8 shadow-soft">
            <h3 className="text-2xl font-display font-semibold text-foreground mb-6 flex items-center gap-3">
              <MapPin className="w-6 h-6 text-primary" />
              {copy.details}
            </h3>
            <ul className="space-y-4">
              <li className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <span className="font-semibold text-foreground sm:min-w-32">
                  {copy.address}
                </span>
                <span className="text-muted-foreground">
                  {copy.region} {ui[locale].address}
                </span>
              </li>
              <li className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <span className="font-semibold text-foreground sm:min-w-32">
                  {copy.phone}
                </span>
                <a
                  href={contact.phoneHref}
                  className="text-primary hover:underline"
                >
                  {contact.phoneDisplay}
                </a>
              </li>
              <li className="flex flex-col sm:flex-row items-start gap-2 sm:gap-3">
                <span className="font-semibold text-foreground sm:min-w-32">
                  {copy.founded}
                </span>
                <span className="text-muted-foreground">2002</span>
              </li>
            </ul>
          </div>

          <div className="bg-card rounded-2xl p-8 shadow-soft">
            <h3 className="text-2xl font-display font-semibold text-foreground mb-6 flex items-center gap-3">
              <Shield className="w-6 h-6 text-primary" />
              {copy.standards}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {copy.standardsIntro}{" "}
              <a href="https://export.bgov.kz/ru/exporter/724/" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                {copy.exporter}
              </a>. {copy.documents}
            </p>
            <div className="flex flex-wrap gap-3 mb-6">
              {certificates.map((cert) => (
                <span
                  key={cert}
                  className="px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium"
                >
                  {cert}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 p-4 bg-accent/50 rounded-xl">
              <Trophy className="w-8 h-8 text-primary shrink-0" />
              <p className="text-muted-foreground text-sm">
                <a href="https://altynsapa.kz/ru/node/112" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {copy.awardIntro} <strong className="text-foreground">{copy.award}</strong>, {copy.awardYear}
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
