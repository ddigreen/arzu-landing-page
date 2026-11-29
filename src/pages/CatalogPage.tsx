import PageLayout from "@/components/PageLayout";
import CatalogGrid from "@/components/CatalogGrid";
import { ui, useLocale } from "@/lib/locale";
export default function CatalogPage() { const locale = useLocale(); return <PageLayout><h1 className="font-display text-4xl md:text-5xl">{ui[locale].catalogue}</h1><p className="text-muted-foreground text-lg mt-5 max-w-3xl">{locale === "kk" ? "Үйде ас дайындауға және үлкен дастарханға арналған жайма, кеспе, макарон және ұн. Әр өнімнің қаптамасын, салмағын және қолданылуын қараңыз." : "Жайма, лапша, макароны и мука для домашней кухни и большого дастархана. У каждого продукта — упаковка, фасовка и назначение."}</p><CatalogGrid headingLevel={2} /></PageLayout>; }
