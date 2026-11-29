import { Mail, MapPin, Phone } from "lucide-react";
import { contact } from "@/config/contact";
import { products } from "@/data/products";
import { localPath, ui, useLocale } from "@/lib/locale";
import { localizedProduct } from "@/lib/localized-content";

const featuredProductSlugs = [
  "zhaima-300",
  "classic-900",
  "premium-980",
  "astau-1800",
  "lagman-tomato-300",
  "flour-premium",
];

const Footer = () => {
  const locale = useLocale();
  const text = ui[locale];
  const home = localPath(locale);
  const links = [
    { label: text.home, href: home },
    { label: text.about, href: `${home}#about` },
    { label: text.recipes, href: localPath(locale, "/recipes/") },
    { label: text.stores, href: `${home}#stores` },
    { label: locale === "kk" ? "Сертификаттар" : "Сертификаты", href: `${home}#certificates` },
    { label: locale === "kk" ? "Серіктестер" : "Партнёры", href: `${home}#partners` },
    { label: text.business, href: localPath(locale, "/business/") },
    { label: text.contact, href: `${home}#contact-form` },
  ];
  const featuredProducts = featuredProductSlugs.flatMap((slug) => {
    const product = products.find((item) => item.slug === slug);
    return product ? [localizedProduct(product, locale)] : [];
  });
  const linkClass = "inline-flex min-h-11 items-center py-2 text-card/80 hover:text-primary transition-colors";

  return (
    <footer id="contacts" className="bg-charcoal text-card">
      <div className="container-wide py-12 lg:py-16">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="min-w-0">
            <a href={home} className="inline-flex min-h-11 items-center text-3xl font-display font-bold tracking-wider text-primary" aria-label={`ARZU — ${text.home}`}>
              ARZU
            </a>
            <p className="text-card/80 leading-relaxed mt-4 max-w-xs">{text.footer}</p>
          </div>

          <nav className="min-w-0" aria-label={locale === "kk" ? "Сайттың төменгі навигациясы" : "Навигация внизу страницы"}>
            <h2 className="text-lg font-semibold mb-4">{text.navigation}</h2>
            <ul>
              {links.map((link) => (
                <li key={link.href}><a href={link.href} className={linkClass}>{link.label}</a></li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <h2 className="text-lg font-semibold mb-4">
              <a href={localPath(locale, "/products/")} className="hover:text-primary transition-colors">{text.products}</a>
            </h2>
            <ul>
              {featuredProducts.map((product) => (
                <li key={product.slug}>
                  <a href={localPath(locale, `/products/${product.slug}/`)} className={`${linkClass} flex-wrap gap-x-1.5 break-words`}>
                    <span>{product.name}</span>
                    <span className="text-sm text-card/60">{product.weight}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a href={localPath(locale, "/products/")} className="inline-flex min-h-11 items-center py-2 mt-2 text-primary underline underline-offset-4">
              {locale === "kk" ? "Толық каталог" : "Весь каталог"}
            </a>
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-semibold mb-4">{text.contacts}</h2>
            <address className="not-italic text-card/80">
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-1" aria-hidden="true" />
                  <span className="leading-relaxed">{text.address}</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <a href={contact.phoneHref} className="inline-flex min-h-11 items-center hover:text-primary transition-colors">{contact.phoneDisplay}</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                  <a href={contact.emailHref} className="inline-flex min-h-11 items-center break-all hover:text-primary transition-colors">{contact.email}</a>
                </li>
              </ul>
            </address>
          </div>
        </div>
        <p className="mt-10 pt-6 border-t border-card/15 text-sm text-card/70">
          © {new Date().getFullYear()} {text.manufacturer}. {text.rights}
        </p>
      </div>
    </footer>
  );
};
export default Footer;
