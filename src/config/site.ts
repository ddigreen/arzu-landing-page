export type Locale = "ru" | "kk";

export const site = {
  origin: "https://arzu.com.kz",
  name: "ARZU",
  legalName: "ТОО «Та-Мак»",
  socialImage: "/social-preview.jpg",
  brandImage: "/brand-image.png",
} as const;

export const localizedSite = {
  ru: {
    language: "ru-KZ",
    ogLocale: "ru_KZ",
    title: "АРЗУ — жайма, лапша и мука из Казахстана",
    description: "Жайма для бешбармака, лапша и мука АРЗУ от ТОО «Та-Мак», Тараз. Ассортимент, рецепты, контакты и информация для партнёров.",
  },
  kk: {
    language: "kk-KZ",
    ogLocale: "kk_KZ",
    title: "ARZU — Қазақстанда өндірілген жайма, кеспе және ұн",
    description: "Тараздағы «Та-Мак» ЖШС өндіретін ARZU жаймасы, кеспесі және ұны. Өнімдер, тағам дайындау тәсілдері, байланыс және серіктестерге арналған ақпарат.",
  },
} as const;
