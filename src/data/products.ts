import productZhaima300 from "@/assets/optimized/product-zhaima-300-960.webp";
import productClassic from "@/assets/optimized/product-classic-900-960.webp";
import productPremium from "@/assets/optimized/product-premium-980-960.webp";
import productZhaima3kg from "@/assets/optimized/product-zhaima-3kg-960.webp";
import productAstau98 from "@/assets/optimized/product-astau-980-960.webp";
import productAstau18 from "@/assets/optimized/product-astau-1800-930.webp";
import productSochni from "@/assets/optimized/product-sochni-300-920.webp";
import productSochniTomato from "@/assets/optimized/product-sochni-tomato-300-811.webp";
import productLagman from "@/assets/optimized/product-lagman-300-893.webp";
import productLagmanTomato from "@/assets/optimized/product-lagman-tomato-300-824.webp";
import productTaigliaTomato from "@/assets/optimized/product-tagliatelle-tomato-960.webp";
import productManparTomato from "@/assets/optimized/product-manpar-tomato-300-775.webp";
import productTagliatelle from "@/assets/optimized/product-tagliatelle-960.webp";
import productSpiral from "@/assets/optimized/product-spiral-400-960.webp";
import productPenne from "@/assets/optimized/product-penne-400-960.webp";
import productHorns6 from "@/assets/optimized/product-horns-6-400-960.webp";
import productHorns8 from "@/assets/optimized/product-horns-8-400-960.webp";
import productShells from "@/assets/optimized/product-shells-400-960.webp";
import productVermicelli from "@/assets/optimized/product-vermicelli-400-960.webp";
import productVermicelli2kg from "@/assets/optimized/product-vermicelli-2kg-670.webp";
import productHorns2kg from "@/assets/optimized/product-horns-2kg-656.webp";
import productFlourPremium from "@/assets/optimized/product-flour-premium-2kg-694.webp";
import productFlourFirst from "@/assets/optimized/product-flour-first-2kg-696.webp";

export const productCategories = ["Жайма", "Лапша", "Макароны", "Мука"] as const;
export type ProductCategory = (typeof productCategories)[number];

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
  category: ProductCategory;
  specs: { servings: string; cookTime: string; storage: string; composition: string };
};

// Facts below are read from the manufacturer's package photos (November 2026):
// cooking times and composition are quoted only where the back label was legible.
// Values stay literal so tests/site-content.test.mjs can inspect them without running code.
export const products: Product[] = [
  {
    id: 1,
    slug: "zhaima-300",
    name: "Arzu Жайма",
    weight: "300 г",
    description: "Жайма «по-домашнему тонкая» для бешбармака и домашних блюд. Упаковка 300 г.",
    fullDescription: "Arzu Жайма — тонкие листы теста для бешбармака и других домашних блюд в коробке с окном в форме Казахстана. Масса нетто — 300 г. Количество порций зависит от блюда. Способ приготовления, состав и условия хранения сверяйте с маркировкой приобретённой упаковки.",
    image: productZhaima300,
    badges: ["Хит продаж"],
    featured: true,
    category: "Жайма",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 2,
    slug: "classic-900",
    name: "Arzu Classic",
    weight: "900 г",
    description: "Классическая жайма в семейной упаковке с ручкой. На упаковке указано 12 порций.",
    fullDescription: "Arzu Classic — жайма «по-домашнему тонкая» в коробке 900 г с ручкой для переноски. На упаковке указано 12 порций; фактический выход зависит от блюда. Состав по маркировке: мука высшего сорта, вода, соль. Время варки — 5–7 минут.",
    image: productClassic,
    badges: ["Семейная"],
    featured: false,
    category: "Жайма",
    specs: { servings: "12 порций по маркировке", cookTime: "5–7 минут", storage: "24 месяца при температуре не выше +30 °C", composition: "Мука высшего сорта, вода, соль" },
  },
  {
    id: 3,
    slug: "premium-980",
    name: "Arzu Premium",
    weight: "980 г",
    description: "Жайма линейки Arzu Premium в упаковке 980 г. На упаковке указано 14 порций.",
    fullDescription: "Arzu Premium — жайма «по-домашнему тонкая» в упаковке 980 г для семейного дастархана. На упаковке указано 14 порций; фактический выход зависит от блюда. Состав по маркировке: мука высшего сорта, вода, соль. Время варки — 5–7 минут.",
    image: productPremium,
    badges: ["Премиум"],
    featured: true,
    category: "Жайма",
    specs: { servings: "14 порций по маркировке", cookTime: "5–7 минут", storage: "24 месяца при температуре не выше +30 °C", composition: "Мука высшего сорта, вода, соль" },
  },
  {
    id: 4,
    slug: "zhaima-3kg",
    name: "Arzu Жайма Опт",
    weight: "3 кг",
    description: "Оптовая упаковка жаймы для предприятий общественного питания и крупных мероприятий",
    fullDescription: "Arzu Жайма в упаковке 3 кг — формат для предприятий общественного питания и большого дастархана. На упаковке указано 40 порций; фактический выход зависит от блюда. Условия поставки и наличие уточняйте у производителя.",
    image: productZhaima3kg,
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
    id: 14,
    slug: "sochni-300",
    name: "ARZU Сочни",
    weight: "300 г",
    description: "Квадратные листы теста для бешбармака в упаковке «По-домашнему — с душой и заботой». 300 г.",
    fullDescription: "ARZU Сочни — квадратные листы теста для бешбармака и домашних блюд в прозрачной упаковке 300 г. Состав, способ приготовления и условия хранения указаны на упаковке.",
    image: productSochni,
    badges: ["По-домашнему"],
    featured: false,
    category: "Жайма",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 15,
    slug: "sochni-tomato-300",
    name: "Арзу Сочни с томатом",
    weight: "300 г",
    description: "Сочни для бешбармака с томатом. Упаковка 300 г, время варки — 8 минут.",
    fullDescription: "Арзу Сочни с томатом — листы теста для бешбармака с добавлением томата в крафт-пакете 300 г. Состав по маркировке: мука высшего сорта, вода, соль, томат. Время варки — 8 минут.",
    image: productSochniTomato,
    badges: ["С томатом"],
    featured: false,
    category: "Жайма",
    specs: { servings: "Зависит от блюда", cookTime: "8 минут", storage: "24 месяца при температуре не выше +30 °C", composition: "Мука высшего сорта, вода, соль, томат" },
  },
  {
    id: 16,
    slug: "lagman-300",
    name: "ARZU Лапша для лагмана",
    weight: "300 г",
    description: "Пшеничная лапша для лагмана в упаковке «По-домашнему — с душой и заботой». 300 г.",
    fullDescription: "ARZU Лапша для лагмана — макаронные изделия в прозрачной упаковке 300 г для лагмана с мясом и овощами. Состав, способ приготовления и условия хранения указаны на упаковке.",
    image: productLagman,
    badges: ["По-домашнему"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 7,
    slug: "lagman-tomato-300",
    name: "Арзу Лапша для лагмана с томатом",
    weight: "300 г",
    description: "Пшеничная лапша с томатом для классического лагмана. Время варки — 8 минут.",
    fullDescription: "Арзу Лапша для лагмана с томатом — макаронные изделия в крафт-пакете 300 г для лагмана с мясом и овощами. Состав по маркировке: мука высшего сорта, вода, соль, томат. Время варки — 8 минут.",
    image: productLagmanTomato,
    badges: ["С томатом"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "8 минут", storage: "24 месяца при температуре не выше +30 °C", composition: "Мука высшего сорта, вода, соль, томат" },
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
    name: "Арзу Манпар с томатом",
    weight: "300 г",
    description: "Кусочки теста с томатом для ароматного манпара. Время варки — 8 минут.",
    fullDescription: "Арзу Манпар с томатом — кусочки теста для манпара с мясом, овощами и бульоном в крафт-пакете 300 г. Состав по маркировке: мука высшего сорта, вода, соль, томат. Время варки — 8 минут.",
    image: productManparTomato,
    badges: ["С томатом"],
    featured: false,
    category: "Лапша",
    specs: { servings: "Зависит от блюда", cookTime: "8 минут", storage: "24 месяца при температуре не выше +30 °C", composition: "Мука высшего сорта, вода, соль, томат" },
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
    id: 17,
    slug: "spiral-400",
    name: "Арзу Спираль",
    weight: "400 г",
    description: "Макаронные изделия в форме спирали — новинка в коробке с окном. 400 г.",
    fullDescription: "Арзу Спираль — макаронные изделия в форме спирали в коробке 400 г с окном в форме Казахстана. Подходят для гарниров, запеканок и блюд с соусом. Время варки — 10–12 минут.",
    image: productSpiral,
    badges: ["Новинка"],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "10–12 минут", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 18,
    slug: "penne-400",
    name: "Арзу Перья",
    weight: "400 г",
    description: "Макаронные изделия «Перья» для пасты с соусом и запеканок. 400 г.",
    fullDescription: "Арзу Перья — трубчатые макаронные изделия со скошенным срезом в коробке 400 г. Хорошо держат соус. Время варки — 10–12 минут.",
    image: productPenne,
    badges: [],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "10–12 минут", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 19,
    slug: "horns-6-400",
    name: "Арзу Рожки №6",
    weight: "400 г",
    description: "Классические рожки для гарнира и макарон по-флотски. 400 г.",
    fullDescription: "Арзу Рожки №6 — изогнутые трубчатые макаронные изделия в коробке 400 г. Подходят для гарнира, макарон по-флотски и супов. Время варки — 10–12 минут.",
    image: productHorns6,
    badges: [],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "10–12 минут", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 20,
    slug: "horns-8-400",
    name: "Арзу Рожки №8",
    weight: "400 г",
    description: "Крупные рожки в тёмной коробке с орнаментом. 400 г.",
    fullDescription: "Арзу Рожки №8 — крупные трубчатые макаронные изделия в коробке 400 г с орнаментом. Подходят для гарнира и запеканок. Время варки — 10–12 минут.",
    image: productHorns8,
    badges: [],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "10–12 минут", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 21,
    slug: "shells-400",
    name: "Арзу Ракушки",
    weight: "400 г",
    description: "Макаронные изделия «Ракушки» для гарнира и блюд с соусом. 400 г.",
    fullDescription: "Арзу Ракушки — макаронные изделия в форме ракушек в коробке 400 г. Внутри формы задерживается соус. Время варки — 10–12 минут.",
    image: productShells,
    badges: [],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "10–12 минут", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 22,
    slug: "vermicelli-400",
    name: "Арзу Вермишель",
    weight: "400 г",
    description: "Вермишель для супов и гарнира в тёмной коробке с орнаментом. 400 г.",
    fullDescription: "Арзу Вермишель — тонкие макаронные изделия в коробке 400 г с орнаментом. Подходят для супов, лапши с бульоном и гарнира. Время варки — 10–12 минут.",
    image: productVermicelli,
    badges: [],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "10–12 минут", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 23,
    slug: "vermicelli-2kg",
    name: "Арзу Вермишель, итальянская технология",
    weight: "2 кг",
    description: "Вермишель, изготовленная по итальянской технологии, в большой упаковке 2 кг.",
    fullDescription: "Арзу Вермишель — макаронные изделия, изготовленные по итальянской технологии, в пакете 2 кг. Удобный формат для большой семьи и общепита. Состав, время варки и условия хранения указаны на упаковке.",
    image: productVermicelli2kg,
    badges: ["Итальянская технология"],
    featured: false,
    category: "Макароны",
    specs: { servings: "Зависит от блюда", cookTime: "По инструкции на упаковке", storage: "См. маркировку", composition: "См. маркировку и аллергены на упаковке" },
  },
  {
    id: 24,
    slug: "horns-2kg",
    name: "Арзу Рожки, итальянская технология",
    weight: "2 кг",
    description: "Рожки, изготовленные по итальянской технологии, в большой упаковке 2 кг.",
    fullDescription: "Арзу Рожки — макаронные изделия, изготовленные по итальянской технологии, в пакете 2 кг. Удобный формат для большой семьи и общепита. Состав, время варки и условия хранения указаны на упаковке.",
    image: productHorns2kg,
    badges: ["Итальянская технология"],
    featured: false,
    category: "Макароны",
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
