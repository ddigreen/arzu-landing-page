import PageLayout from "@/components/PageLayout";
import RecipeGrid from "@/components/RecipeGrid";
import { ui, useLocale } from "@/lib/locale";
export default function RecipeListPage() { const locale = useLocale(); return <PageLayout><h1 className="font-display text-4xl md:text-5xl">{ui[locale].recipes}</h1><p className="text-muted-foreground text-lg mt-5">{locale === "kk" ? "ARZU өнімдерімен дастарханға арналған тағамдар. Қажетті өнімдер мен дайындау реті." : "Блюда с продукцией АРЗУ: ингредиенты и приготовление по шагам."}</p><RecipeGrid headingLevel={2} /></PageLayout>; }
