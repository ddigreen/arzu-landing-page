import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, Check, CheckCheck, Package, Trash2 } from "lucide-react";
import { productCategories, products, type ProductCategory } from "@/data/products";
import { categoryName, localizedProduct } from "@/lib/localized-content";
import { useLocale } from "@/lib/locale";
import { getResponsiveImage } from "@/lib/responsive-images";
import { buildBusinessRequest, type BusinessRequestDetails, type BusinessRequestLine, type BusinessUnit } from "@/lib/business-request";
import "./BusinessRequestBuilder.css";

const copyByLocale = {
  ru: {
    eyebrow: "Начнём с вашего ассортимента", title: "Соберите запрос на поставку",
    intro: "Выберите продукцию и фасовки, укажите город и ориентировочный объём. Мы подготовим текст для формы ниже.",
    steps: ["Ассортимент", "Регион и объём", "Проверка"], all: "Все", selected: "Выбрано позиций", packaging: "Фасовка", select: "Выбрать", chosen: "Выбрано",
    next: "Продолжить", back: "Назад", company: "Компания", companyPlaceholder: "Название магазина или компании", city: "Город поставки", cityPlaceholder: "Например, Алматы",
    quantity: "Количество", unit: "Единица", units: { packs: "упаковок", kg: "кг", tonnes: "тонн" }, remove: "Убрать", note: "Комментарий · необязательно", notePlaceholder: "Периодичность закупки, формат бизнеса или вопрос",
    volumeNote: "Это планируемый объём вашего запроса. Минимальную партию, наличие и условия поставки уточнит производитель.",
    summary: "Проверьте будущую заявку", summaryNote: "Текст можно будет отредактировать в форме ниже. Проверьте его и откройте WhatsApp — отправить сообщение нужно будет там.", transfer: "Перенести в форму", transferred: "Черновик передан в форму ниже. Проверьте сообщение и добавьте контакты.",
    noSend: "На этом шаге ничего не отправляется.", edit: "Изменить данные", selectOne: "Выберите хотя бы один товар.", count: "позиций", characters: "символов",
  },
  kk: {
    eyebrow: "Ассортиментіңізден бастайық", title: "Жеткізуге сұрау дайындаңыз",
    intro: "Өнімдер мен қаптамаларды таңдап, қала мен шамамен сатып алу көлемін көрсетіңіз. Төмендегі нысанға хабарлама дайындаймыз.",
    steps: ["Ассортимент", "Өңір және көлем", "Тексеру"], all: "Барлығы", selected: "Таңдалған өнім", packaging: "Қаптама", select: "Таңдау", chosen: "Таңдалды",
    next: "Жалғастыру", back: "Артқа", company: "Компания", companyPlaceholder: "Дүкен немесе компания атауы", city: "Жеткізу қаласы", cityPlaceholder: "Мысалы, Алматы",
    quantity: "Мөлшері", unit: "Өлшем бірлігі", units: { packs: "қаптама", kg: "кг", tonnes: "тонна" }, remove: "Алып тастау", note: "Ескерту · міндетті емес", notePlaceholder: "Сатып алу жиілігі, бизнес түрі немесе сұрағыңыз",
    volumeNote: "Бұл — сұрауыңыздағы жоспарланған көлем. Ең аз партияны, өнімнің бар-жоғын және жеткізу шарттарын өндіруші нақтылайды.",
    summary: "Болашақ өтінімді тексеріңіз", summaryNote: "Мәтінді төмендегі нысанда өңдеуге болады. Оны тексеріп, WhatsApp-та ашыңыз — хабарламаны сол жерде өзіңіз жібересіз.", transfer: "Нысанға көшіру", transferred: "Хабарлама төмендегі нысанға көшірілді. Мәтінді тексеріп, байланыс деректерін қосыңыз.",
    noSend: "Бұл қадамда ештеңе жіберілмейді.", edit: "Деректерді өзгерту", selectOne: "Кемінде бір өнімді таңдаңыз.", count: "өнім", characters: "таңба",
  },
} as const;

export default function BusinessRequestBuilder({ initialProductSlug, onPrepare }: { initialProductSlug?: string; onPrepare: (message: string) => void }) {
  const locale = useLocale();
  const copy = copyByLocale[locale];
  const catalogue = products.map((product) => localizedProduct(product, locale));
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState("all");
  const [lines, setLines] = useState<BusinessRequestLine[]>(() => products.some((product) => product.slug === initialProductSlug)
    ? [{ slug: initialProductSlug!, quantity: "1", unit: "packs" }] : []);
  const [details, setDetails] = useState<BusinessRequestDetails>({ company: "", city: "", note: "" });
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [transferred, setTransferred] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const lastStep = useRef(step);
  const draft = buildBusinessRequest(locale, details, lines, catalogue);
  const filteredProducts = category === "all" ? catalogue : catalogue.filter((product) => product.category === category);

  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    headingRef.current?.focus({ preventScroll: true });
    sectionRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [step]);

  const goToStep = (target: number) => {
    if (target > 0 && !lines.length) { setError({ field: "lines", message: copy.selectOne }); return; }
    if (target === 2 && draft.ok === false) { setError(draft); return; }
    setError(null);
    setStep(target);
  };
  const toggleProduct = (slug: string) => {
    setLines((previous) => previous.some((line) => line.slug === slug) ? previous.filter((line) => line.slug !== slug) : [...previous, { slug, quantity: "1", unit: "packs" }]);
    setError(null);
    setTransferred(false);
  };
  const updateLine = (slug: string, value: Partial<BusinessRequestLine>) => {
    setLines((previous) => previous.map((line) => line.slug === slug ? { ...line, ...value } : line));
    setTransferred(false);
    setError(null);
  };
  const updateDetails = (key: keyof BusinessRequestDetails, value: string) => {
    setDetails((previous) => ({ ...previous, [key]: value }));
    setTransferred(false);
    setError(null);
  };

  return <section id="business-builder" ref={sectionRef} className="business-builder" aria-labelledby="business-builder-title">
    <header className="business-builder__heading"><div><p className="business-builder__eyebrow">{copy.eyebrow}</p><h2 id="business-builder-title">{copy.title}</h2><p className="business-builder__intro">{copy.intro}</p></div><span className="business-builder__seal" aria-hidden="true"><Package size={32} strokeWidth={1.3} /></span></header>
    <ol className="business-builder__steps" aria-label={locale === "kk" ? "Сұрау қадамдары" : "Шаги запроса"}>{copy.steps.map((label, index) => <li key={label}><button type="button" aria-current={step === index ? "step" : undefined} disabled={index > step} onClick={() => goToStep(index)}><span aria-hidden="true">{index < step ? <Check size={16} /> : String(index + 1).padStart(2, "0")}</span><span>{label}</span></button></li>)}</ol>
    <div className="business-builder__panel" key={step}>
      <div className="business-builder__panel-heading"><h3 ref={headingRef} tabIndex={-1}>{copy.steps[step]}</h3><span>{copy.selected}: <strong>{lines.length}</strong></span></div>
      {step === 0 && <>
        <div className="business-builder__categories" role="group" aria-label={locale === "kk" ? "Өнім санаты" : "Категория продукции"}>{["all", ...productCategories].map((item) => <button type="button" key={item} aria-pressed={item === category} onClick={() => setCategory(item)}>{item === "all" ? copy.all : categoryName(item as ProductCategory, locale)}</button>)}</div>
        <div className="business-builder__products">{filteredProducts.map((product) => {
          const selected = lines.some((line) => line.slug === product.slug);
          return <button type="button" key={product.slug} className="business-builder__product" aria-pressed={selected} onClick={() => toggleProduct(product.slug)}>
            <span className="business-builder__product-image"><img {...getResponsiveImage(product.image)} sizes="72px" loading="lazy" decoding="async" alt="" /></span>
            <span className="business-builder__product-copy"><strong>{product.name}</strong><span>{copy.packaging} · {product.weight}</span></span>
            <span className="business-builder__check" aria-hidden="true">{selected ? <Check size={15} /> : "+"}</span><span className="sr-only">{selected ? copy.chosen : copy.select}</span>
          </button>;
        })}</div>
      </>}
      {step === 1 && <>
        <div className="business-builder__fields"><label>{copy.company}<input name="businessCompany" autoComplete="organization" value={details.company} onChange={(event) => updateDetails("company", event.target.value)} maxLength={80} placeholder={copy.companyPlaceholder} aria-invalid={error?.field === "company"} /></label><label>{copy.city}<input name="businessCity" autoComplete="address-level2" value={details.city} onChange={(event) => updateDetails("city", event.target.value)} maxLength={60} placeholder={copy.cityPlaceholder} aria-invalid={error?.field === "city"} /></label></div>
        <ul className="business-builder__lines">{lines.map((line) => {
          const product = catalogue.find((item) => item.slug === line.slug)!;
          return <li key={line.slug}><div className="business-builder__line-title"><strong>{product.name}</strong><span>{product.weight}</span></div><div className="business-builder__line-inputs"><label><span>{copy.quantity}</span><input aria-label={`${copy.quantity}: ${product.name}, ${product.weight}`} inputMode={line.unit === "packs" ? "numeric" : "decimal"} type="text" value={line.quantity} onChange={(event) => updateLine(line.slug, { quantity: event.target.value })} maxLength={11} aria-invalid={error?.field === "lines"} /></label><label><span>{copy.unit}</span><select aria-label={`${copy.unit}: ${product.name}, ${product.weight}`} value={line.unit} onChange={(event) => updateLine(line.slug, { unit: event.target.value as BusinessUnit })}>{(["packs", "kg", "tonnes"] as const).map((unit) => <option key={unit} value={unit}>{copy.units[unit]}</option>)}</select></label><button type="button" className="business-builder__remove" aria-label={`${copy.remove}: ${product.name}, ${product.weight}`} onClick={() => { toggleProduct(line.slug); if (lines.length === 1) setStep(0); }}><Trash2 size={18} /></button></div></li>;
        })}</ul>
        <p className="business-builder__note">{copy.volumeNote}</p>
        <label className="business-builder__comment">{copy.note}<textarea value={details.note} onChange={(event) => updateDetails("note", event.target.value)} maxLength={180} rows={3} placeholder={copy.notePlaceholder} /></label>
      </>}
      {step === 2 && <div className="business-builder__review"><div className="business-builder__review-heading"><CheckCheck size={22} aria-hidden="true" /><div><h4>{copy.summary}</h4><p>{copy.summaryNote}</p></div></div>{draft.ok && <><pre>{draft.message}</pre><p className="business-builder__character-count">{draft.message.length} / 2000 {copy.characters}</p></>}</div>}
      {error && <p className="business-builder__error" role="alert">{error.message}</p>}
      {transferred && <p className="business-builder__success" role="status">{copy.transferred}</p>}
      <div className="business-builder__footer">{step > 0 ? <button type="button" className="business-builder__back" onClick={() => goToStep(step - 1)}><ArrowLeft size={16} aria-hidden="true" />{step === 2 ? copy.edit : copy.back}</button> : <p className="business-builder__note">{copy.noSend}</p>}
        {step < 2 ? <button type="button" className="business-builder__next" disabled={!lines.length} onClick={() => goToStep(step + 1)}>{copy.next}<ArrowRight size={17} aria-hidden="true" /></button> : <button type="button" className="business-builder__next" onClick={() => { if (draft.ok === false) { setError(draft); return; } onPrepare(draft.message); setTransferred(true); }}>{copy.transfer}<ArrowDownRight size={18} aria-hidden="true" /></button>}
      </div>
    </div>
  </section>;
}
