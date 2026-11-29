import { useLocation } from "react-router-dom";
import type { Locale } from "@/config/site";

export function localeFromPath(path: string): Locale { return /^\/kk(?:\/|$)/.test(path) ? "kk" : "ru"; }
export function neutralPath(path: string): string { return path.replace(/^\/kk(?=\/|$)/, "") || "/"; }
export function localPath(locale: Locale, path = "/"): string { return `${locale === "kk" ? "/kk" : ""}${path.startsWith("/") ? path : `/${path}`}`; }
export function useLocale(): Locale { return localeFromPath(useLocation().pathname); }

export const ui = {
  ru: {
    home: "Главная", products: "Продукция", recipes: "Рецепты", stores: "Где купить", about: "О компании", business: "Для бизнеса", contact: "Связаться", navigation: "Навигация", contacts: "Контакты", menu: "Открыть меню", catalogue: "Каталог продукции", all: "Все", details: "Подробнее", back: "В каталог", weight: "Фасовка", composition: "Состав и аллергены", storage: "Хранение и срок годности", cooking: "Приготовление", portions: "Порции по маркировке", manufacturer: "ТОО «Та-Мак», Тараз", buy: "Уточнить, где купить", productNote: "Состав, аллергены, условия хранения и способ приготовления проверяйте на упаковке конкретной партии. Уточнить характеристики можно у производителя.", wholesale: "Запросить условия поставки", ingredients: "Ингредиенты", steps: "Приготовление по шагам", print: "Распечатать рецепт", related: "Продукция для этого блюда", total: "Ориентировочное общее время", serving: "Количество порций", address: "г. Тараз, ул. Сорокина, 1В", footer: "Жайма, лапша и мука от ТОО «Та-Мак», Тараз.", rights: "Все права защищены.",
  },
  kk: {
    home: "Басты бет", products: "Өнімдер", recipes: "Рецепттер", stores: "Қайдан сатып алуға болады", about: "Компания туралы", business: "Серіктестерге", contact: "Байланысу", navigation: "Бөлімдер", contacts: "Байланыс", menu: "Мәзірді ашу", catalogue: "Өнімдер каталогы", all: "Барлығы", details: "Толығырақ", back: "Каталогқа оралу", weight: "Қаптама салмағы", composition: "Құрамы мен аллергендер", storage: "Сақтау шарттары мен жарамдылық мерзімі", cooking: "Дайындау тәсілі", portions: "Қаптамада көрсетілген үлес саны", manufacturer: "«Та-Мак» ЖШС, Тараз", buy: "Сату орнын нақтылау", productNote: "Өнімнің құрамын, аллергендерін, сақтау шарттары мен дайындау тәсілін нақты қаптамадан тексеріңіз. Сипаттамаларын өндірушіден нақтылауға болады.", wholesale: "Жеткізу шарттарын сұрау", ingredients: "Қажетті өнімдер", steps: "Дайындау реті", print: "Рецептті басып шығару", related: "Осы тағамға арналған өнімдер", total: "Шамамен жалпы дайындалу уақыты", serving: "Үлес саны", address: "Тараз қ., Сорокин көшесі, 1В", footer: "Тараздағы «Та-Мак» ЖШС өндіретін жайма, кеспе және ұн.", rights: "Барлық құқықтар қорғалған.",
  },
} as const;
