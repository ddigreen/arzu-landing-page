import productZhaima from "@/assets/optimized/product-zhaima-960.webp";
import productClassic from "@/assets/optimized/product-noodles-322.webp";
import productPremium from "@/assets/optimized/product-lagman-512.webp";
import productZhaima30 from "@/assets/optimized/product-kespe-960.webp";
import productAstau98 from "@/assets/optimized/product-spaghetti-408.webp";
import productAstau18 from "@/assets/optimized/product-astau18-340.webp";
import productFlourPremium from "@/assets/optimized/product-flour-premium-960.webp";
import productFlourFirst from "@/assets/optimized/product-flour-first-960.webp";
import productLagmanTomato from "@/assets/optimized/product-lagman-tomato-960.webp";

import productTaigliaTomato from "@/assets/optimized/product-tagliatelle-tomato-960.webp";
import productManpar from "@/assets/optimized/product-manpar-352.webp";
import productTagliatelle from "@/assets/optimized/product-tagliatelle-960.webp";

export type Product = {
  id: number;
  slug: string;
  name: string;
  weight: string;
  description: string;
  fullDescription: string;
  image: string;
  badges: string[];
  featured: boolean;
  category: "Жайма" | "Лапша" | "Мука";
  specs: { servings: string; cookTime: string; storage: string; composition: string };
};

export const products: Product[] = [
  {
    id: 1,
    slug: "zhaima-300",
    name: "Arzu Жайма",
    weight: "300 г",
    description: "Жайма для бешбармака и домашних блюд. Упаковка 300 г, на маркировке указано 4 порции.",
    fullDescription: "Arzu Жайма — листы теста для бешбармака и других домашних блюд. Масса нетто — 300 г. На представленной упаковке указано 4 порции; фактический выход зависит от блюда и размера порции. Способ приготовления, состав и условия хранения сверяйте с маркировкой приобретённой упаковки.",
    image: productZhaima,
    badges: ["Хит продаж"],
    featured: true,
    category: "Жайма",
    specs: { servings: "4 порции по маркировке", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 2,
    slug: "classic-900",
    name: "Arzu Classic",
    weight: "900 г",
    description: "Классическая жайма в удобной семейной упаковке с ручкой. Идеальна для большого семейного бешбармака",
    fullDescription: "Arzu Classic — жайма в упаковке 900 г с ручкой для переноски. Подходит для семейного бешбармака и праздничного дастархана. Количество порций зависит от блюда. Состав, способ приготовления и условия хранения указаны на упаковке.",
    image: productClassic,
    badges: ["Семейная"],
    featured: false,
    category: "Жайма",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 3,
    slug: "premium-980",
    name: "Arzu Premium",
    weight: "980 г",
    description: "Жайма линейки Arzu Premium в упаковке 980 г для семейного дастархана.",
    fullDescription: "Arzu Premium — жайма в упаковке 980 г. Подходит для приготовления бешбармака. Отличия состава и способа приготовления проверяйте по маркировке конкретной упаковки.",
    image: productPremium,
    badges: ["Премиум"],
    featured: true,
    category: "Жайма",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 4,
    slug: "zhaima-3kg",
    name: "Arzu Жайма Опт",
    weight: "3 кг",
    description: "Оптовая упаковка жаймы для предприятий общественного питания и крупных мероприятий",
    fullDescription: "Arzu Жайма в упаковке 3 кг — формат для предприятий общественного питания и большого дастархана. На представленной упаковке указано 40 порций; фактический выход зависит от блюда. Условия поставки и наличие уточняйте у производителя.",
    image: productZhaima30,
    badges: ["Опт"],
    featured: false,
    category: "Жайма",
    specs: { servings: "40 порций по маркировке", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 5,
    slug: "astau-980",
    name: "Астау",
    weight: "980 г",
    description: "Макаронные изделия «Астау» — жайма по традиционному рецепту. 6–12 порций в упаковке",
    fullDescription: "Астау 980г — макаронные изделия по традиционному казахскому рецепту. Бренд «Астау» воплощает дух гостеприимства и щедрого дастархана. Удобная упаковка рассчитана на 6–12 порций, что делает её идеальной для повседневного и праздничного использования.",
    image: productAstau98,
    badges: ["Традиционная"],
    featured: false,
    category: "Жайма",
    specs: { servings: "6–12 порций по маркировке", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 6,
    slug: "astau-1800",
    name: "Астау Семейная",
    weight: "1,8 кг",
    description: "Большая упаковка «Астау» на 24 порции для всей семьи и праздничного дастархана",
    fullDescription: "Астау Семейная — жайма в упаковке 1,8 кг для большого дастархана. На представленной упаковке указано 24 порции; фактический выход зависит от блюда. Способ приготовления и состав указаны на упаковке.",
    image: productAstau18,
    badges: ["24 порции"],
    featured: true,
    category: "Жайма",
    specs: { servings: "24 порции по маркировке", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 7,
    slug: "lagman-tomato-300",
    name: "Арзу Лапша для лагмана с томатом",
    weight: "300 г",
    description: "Традиционная пшеничная лапша с томатом для классического лагмана. Упругая текстура, насыщенный вкус",
    fullDescription: "Арзу Лапша для лагмана с томатом — макаронные изделия в упаковке 300 г. Подходит для лагмана с мясом и овощами. Состав, аллергены и время приготовления сверяйте с маркировкой упаковки.",
    image: productLagmanTomato,
    badges: ["С томатом"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 9,
    slug: "tagliatelle-tomato-300",
    name: "Арзу Тальятелле с томатом",
    weight: "300 г",
    description: "Макаронные изделия в форме лент с томатом. Упаковка 300 г.",
    fullDescription: "Арзу Тальятелле с томатом — макаронные изделия в форме лент в упаковке 300 г. Сочетаются с мясными и овощными соусами. Состав, аллергены и время приготовления сверяйте с маркировкой упаковки.",
    image: productTaigliaTomato,
    badges: ["С томатом"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 10,
    slug: "manpar-300",
    name: "Арзу Манпар",
    weight: "300 г",
    description: "Традиционные кусочки теста для приготовления ароматного манпара из качественной пшеничной муки",
    fullDescription: "Арзу Манпар — кусочки теста для приготовления манпара с мясом, овощами и бульоном. Упаковка 300 г. Состав, аллергены и время приготовления сверяйте с маркировкой упаковки.",
    image: productManpar,
    badges: ["Классика"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 11,
    slug: "tagliatelle-300",
    name: "Арзу Тальятелле",
    weight: "300 г",
    description: "Макаронные изделия в форме гнёзд для блюд с любимым соусом. Упаковка 300 г.",
    fullDescription: "Арзу Тальятелле — макаронные изделия в форме гнёзд в упаковке 300 г. Подходят к сливочным, мясным и овощным соусам. Состав, аллергены и время приготовления сверяйте с маркировкой упаковки.",
    image: productTagliatelle,
    badges: ["Тальятелле"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 12,
    slug: "flour-premium",
    name: "Арзу Мука Высший Сорт",
    weight: "50/25/10/5/2 кг",
    description: "Мука пшеничная хлебопекарная высшего сорта для выпечки и приготовления теста.",
    fullDescription: "Арзу Мука Высший Сорт — пшеничная хлебопекарная мука для хлеба, выпечки и домашнего теста. В каталоге представлены фасовки 2, 5, 10, 25 и 50 кг; наличие конкретной фасовки уточняйте у производителя. Условия и срок хранения указаны на упаковке.",
    image: productFlourPremium,
    badges: ["Высший сорт"],
    featured: true,
    category: "Мука",
    specs: { servings: "Зависит от рецепта", cookTime: "Зависит от рецепта", storage: "См. маркировку", composition: "Мука пшеничная хлебопекарная высшего сорта" },
  },
  {
    id: 13,
    slug: "flour-first",
    name: "Арзу Мука Первый Сорт",
    weight: "50/25/10/5/2 кг",
    description: "Мука пшеничная хлебопекарная первого сорта для хлеба и домашней выпечки.",
    fullDescription: "Арзу Мука Первый Сорт — пшеничная хлебопекарная мука для хлеба и домашней выпечки. В каталоге представлены фасовки 2, 5, 10, 25 и 50 кг; наличие конкретной фасовки уточняйте у производителя. Условия и срок хранения указаны на упаковке.",
    image: productFlourFirst,
    badges: ["Первый сорт"],
    featured: false,
    category: "Мука",
    specs: { servings: "Зависит от рецепта", cookTime: "Зависит от рецепта", storage: "См. маркировку", composition: "Мука пшеничная хлебопекарная первого сорта" },
  },
];
