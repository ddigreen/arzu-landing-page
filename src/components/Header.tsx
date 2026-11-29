import { useState, useEffect } from "react";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { localPath, neutralPath, ui, useLocale } from "@/lib/locale";
import "./Header.css";

const sectionNavigation: Record<string, string> = { about: "about", production: "about", strategy: "about", products: "products", recipes: "recipes", stores: "stores", certificates: "about", calculator: "recipes", partners: "about", contact: "contact" };

const Header = () => {
  const locale = useLocale();
  const location = useLocation();
  const text = ui[locale];
  const reduceMotion = useReducedMotion();
  const path = neutralPath(location.pathname);
  const isHome = path === "/";
  const contactLabel = locale === "kk" ? "Бізбен байланысу" : "Связаться с нами";
  const contactHref = isHome || path.startsWith("/business/") ? "#contact-form" : `${localPath(locale)}#contact-form`;
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const solid = isScrolled || !isHome;
  const pageNavigation = path.startsWith("/products/") ? "products" : path.startsWith("/recipes/") ? "recipes" : path.startsWith("/business/") ? "business" : "";
  const activeNavigation = isHome ? sectionNavigation[activeSection] : pageNavigation;
  const home = localPath(locale);
  const links = [
    { id: "products", name: text.products, href: isHome ? `${home}#products` : localPath(locale, "/products/") },
    { id: "recipes", name: text.recipes, href: isHome ? `${home}#recipes` : localPath(locale, "/recipes/") },
    { id: "stores", name: text.stores, href: `${home}#stores` },
    { id: "about", name: text.about, href: `${home}#about` },
    { id: "business", name: text.business, href: localPath(locale, "/business/") },
  ];
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeDesktopMenu = () => { if (desktop.matches) setIsOpen(false); };
    desktop.addEventListener("change", closeDesktopMenu);
    return () => desktop.removeEventListener("change", closeDesktopMenu);
  }, []);
  useEffect(() => {
    let frame = 0;
    const sections = isHome ? [...document.querySelectorAll<HTMLElement>("main section[id]")] : [];
    const update = () => {
      frame = 0;
      setIsScrolled(window.scrollY > 24);
      if (!isHome) return;
      const marker = Math.min(220, window.innerHeight * .32);
      setActiveSection(sections.reduce((selected, section) => section.getBoundingClientRect().top <= marker ? section.id : selected, "home"));
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [isHome, location.pathname]);
  const languageHash = isHome && activeSection
    ? activeSection === "contact" && location.hash === "#contact-form" ? "#contact-form" : `#${activeSection}`
    : location.hash;
  return <header className="arzu-header fixed top-0 left-0 right-0 z-50" data-solid={solid}><div className="container-wide"><nav className="flex items-center justify-between gap-3 h-20" aria-label={text.navigation}>
    <a href={home} className="text-3xl font-display font-bold tracking-wider text-primary" aria-label={`ARZU — ${text.home}`}>ARZU</a>
    <LayoutGroup id="arzu-header-navigation"><ul className="hidden lg:flex items-center gap-1 text-sm">{links.map((link) => <li key={link.id}><a href={link.href} className="arzu-header__link" aria-current={activeNavigation === link.id ? isHome ? "location" : "page" : undefined}>{activeNavigation === link.id && <motion.span className="arzu-header__indicator" layoutId="current-section" initial={false} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 32 }} />}<span>{link.name}</span></a></li>)}</ul></LayoutGroup>
    <div className="flex items-center gap-3"><div className="flex items-center gap-1 text-sm" aria-label={locale === "kk" ? "Сайт тілі" : "Язык сайта"}>{(["ru", "kk"] as const).map((language) => <a key={language} href={`${localPath(language, path)}${location.search}${languageHash}`} lang={language} hrefLang={language} aria-current={language === locale ? "true" : undefined} className={`arzu-header__language px-2 py-2 rounded ${language === locale ? "bg-primary text-primary-foreground" : ""}`}>{language === "kk" ? "ҚАЗ" : "РУС"}</a>)}</div>
      <Sheet open={isOpen} onOpenChange={setIsOpen}><SheetTrigger asChild><button type="button" className="lg:hidden p-3" aria-label={text.menu}><Menu className="h-6 w-6" /></button></SheetTrigger><SheetContent className="w-80 max-w-full" closeLabel={locale === "kk" ? "Жабу" : "Закрыть"}><SheetTitle>{text.navigation}</SheetTitle><SheetDescription className="sr-only">{text.menu}</SheetDescription><ul className="mt-8 space-y-2">{links.map((link) => <li key={link.id}><a href={link.href} className="arzu-header__mobile-link block py-3 text-foreground" aria-current={activeNavigation === link.id ? isHome ? "location" : "page" : undefined} onClick={() => setIsOpen(false)}>{link.name}</a></li>)}</ul><a href={contactHref} className="btn-primary mt-6 inline-flex" onClick={() => setIsOpen(false)}>{contactLabel}</a></SheetContent></Sheet>
    </div></nav></div></header>;
};
export default Header;
