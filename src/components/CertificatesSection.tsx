import { Award, ShieldCheck, Globe } from "lucide-react";
import { contact } from "@/config/contact";
import { useLocale } from "@/lib/locale";

const certificates = [
  {
    icon: ShieldCheck,
    title: "СТ РК ИСО 9001-2009",
    description: "Менеджмент качества — указан в официальном профиле компании",
    descriptionKk: "Сапа менеджменті — компанияның ресми профилінде көрсетілген",
  },
  {
    icon: Award,
    title: "ИСО 22000-2005",
    description: "Безопасность пищевой продукции / ХАССП — указан в профиле компании",
    descriptionKk: "Тамақ өнімдерінің қауіпсіздігі / ХАССП — компания профилінде көрсетілген",
  },
  {
    icon: Globe,
    title: "MS 1500-2004",
    description: "Халал — указан в официальном профиле компании",
    descriptionKk: "Халал — компанияның ресми профилінде көрсетілген",
  },
];

const CertificatesSection = () => {
  const isKazakh = useLocale() === "kk";
  return (
    <section id="certificates" className="section-padding bg-background">
      <div className="container-wide">
        <div className="text-center mb-16">
          <span className="inline-block text-primary font-semibold text-sm uppercase tracking-widest mb-4">
            {isKazakh ? "Сапа құжаттары" : "Документы о качестве"}
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-6">
            {isKazakh ? "Сертификаттар мен стандарттар" : "Сертификаты и стандарты"}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {isKazakh
              ? "Ресми экспорт каталогында компания стандарттары туралы мәлімет берілген. Сіздің жеткізіліміңізге қатысты қолданыстағы сертификаттар мен декларацияларды өндірушіден сұрауға болады."
              : "В официальном экспортном каталоге приведены сведения о стандартах компании. Актуальные сертификаты и декларации для вашей поставки можно запросить у производителя."}
          </p>
          <a
            href="https://export.bgov.kz/ru/exporter/724/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-primary underline underline-offset-4"
          >
            {isKazakh ? "Buy From Kazakhstan каталогындағы «Та-Мак» ЖШС профилі" : "Профиль ТОО «Та-Мак» в каталоге Buy From Kazakhstan"}
          </a>
        </div>
        <div className="mt-8 text-center">
          <a href={contact.emailHref} className="inline-block text-primary font-semibold underline underline-offset-4">
            {isKazakh ? "Қолданыстағы құжаттарды сұрау" : "Запросить актуальные документы"}
          </a>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {certificates.map((cert, index) => (
            <div
              key={cert.title}
              className="group relative bg-card rounded-2xl p-8 shadow-soft card-hover border border-border/50 overflow-hidden"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-500" />

              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                  <cert.icon className="w-8 h-8 text-primary group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="text-xl font-display font-bold text-foreground mb-3">
                  {cert.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {isKazakh ? cert.descriptionKk : cert.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CertificatesSection;
