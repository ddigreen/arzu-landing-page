import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import ContactSection, { type PreparedContactMessage } from "@/components/ContactSection";
import BusinessRequestBuilder from "@/components/BusinessRequestBuilder";
import { products } from "@/data/products";
import { localizedProduct } from "@/lib/localized-content";
import { localPath, useLocale } from "@/lib/locale";
import { contact } from "@/config/contact";

export default function BusinessPage() {
  const locale = useLocale();
  const [params] = useSearchParams();
  const [preparedMessage, setPreparedMessage] = useState<PreparedContactMessage | null>(null);
  const product = products.find((item) => item.slug === params.get("product"));
  const choice = product ? `${localizedProduct(product, locale).name}, ${product.weight}` : "";
  const template = locale === "kk" ? `Компания:\nҚала:\nҚызықтыратын өнімдер: ${choice}\nЖоспарланған көлем:\nСұрағым:` : `Компания:\nГород:\nИнтересующая продукция: ${choice}\nПланируемый объём:\nВопрос:`;
  return <PageLayout><span className="text-sm text-muted-foreground">{locale === "kk" ? "«Та-Мак» ЖШС / Тараз" : "ТОО «Та-Мак» / Тараз"}</span><h1 className="font-display text-3xl sm:text-4xl md:text-5xl mt-4 max-w-4xl break-words">{locale === "kk" ? "Дүкендерге, дистрибьюторларға және HoReCa саласына арналған ARZU өнімдері" : "Поставки АРЗУ для магазинов, дистрибьюторов и HoReCa"}</h1><p className="text-lg text-muted-foreground leading-relaxed max-w-3xl mt-6">{locale === "kk" ? "Жайма, кеспе және ұн. Ассортимент пен жеткізу шарттарын өңіріңізге және жоспарланған көлемге қарай талқылаймыз." : "Жайма, лапша и мука. Ассортимент и условия поставки обсудим с учётом вашего региона и планируемого объёма."}</p><div className="flex flex-wrap gap-4 my-8"><a href={`/catalog-arzu-${locale}.csv`} download className="btn-secondary">{locale === "kk" ? "Ассортиментті жүктеу · CSV" : "Скачать ассортимент · CSV"}</a><a href={localPath(locale, "/products/")} className="btn-primary">{locale === "kk" ? "Өнімдерді қарау" : "Посмотреть продукцию"}</a></div>
    <BusinessRequestBuilder initialProductSlug={product?.slug} onPrepare={(message) => setPreparedMessage((previous) => ({ id: (previous?.id ?? 0) + 1, text: message }))} />
    <div className="grid md:grid-cols-3 gap-5 my-12">{(locale === "kk" ? [["Ассортимент", "Жайма, кеспе, жоғары және бірінші сұрыпты ұн. Қаптама салмағы каталогта көрсетілген."], ["Өңір және көлем", "Компанияңызды, қалаңызды және жоспарланған сатып алу көлемін көрсетіңіз."], ["Құжаттар", "Өнімге арналған қолданыстағы құжаттарды өндірушіден сұраңыз."]] : [["Ассортимент", "Жайма, лапша, мука высшего и первого сорта. Фасовки указаны в каталоге."], ["Регион и объём", "Укажите компанию, город и планируемый объём закупки."], ["Документы", "Актуальные документы на продукцию можно запросить у производителя."]]).map(([title, description]) => <section key={title} className="bg-card border border-border rounded-xl p-6"><h2 className="font-display text-2xl mb-3">{title}</h2><p className="text-muted-foreground leading-relaxed">{description}</p></section>)}</div>
    <p className="leading-relaxed">{locale === "kk" ? "Байланыс:" : "Прямой контакт:"} <a href={contact.phoneHref} className="text-primary underline">{contact.phoneDisplay}</a> · <a href={contact.emailHref} className="text-primary underline">{contact.email}</a></p>
    <div className="mt-12 business-contact"><ContactSection initialMessage={template} preparedMessage={preparedMessage} /></div>
  </PageLayout>;
}
