import { contact } from "../config/contact.ts";
import { localizedSite, site, type Locale } from "../config/site.ts";

export type JsonLd = Record<string, unknown> | Record<string, unknown>[];

export type PageMetadata = {
  title: string;
  description: string;
  canonical: string;
  language: string;
  locale: Locale;
  alternates: { language: string; href: string }[];
  image: string;
  type: "website" | "article";
  robots: "index,follow" | "noindex,follow";
  jsonLd?: JsonLd;
};

export type PageMetadataInput = {
  locale: Locale;
  /** Locale-neutral route, for example /products/zhaima/. */
  path: string;
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
  jsonLd?: JsonLd;
  index?: boolean;
};

export function alternatePath(path: string, locale: Locale): string {
  const pathname = new URL(path, site.origin).pathname.replace(/^\/kk(?=\/|$)/, "");
  const normalized = `/${pathname.split("/").filter(Boolean).join("/")}`;
  const trailing = normalized === "/" ? "/" : `${normalized}/`;
  return locale === "kk" ? `/kk${trailing}` : trailing;
}

export function canonicalUrl(path: string, locale: Locale): string {
  return `${site.origin}${alternatePath(path, locale)}`;
}

export function absoluteAssetUrl(path: string): string {
  return new URL(path, site.origin).href;
}

export function createPageMetadata(input: PageMetadataInput): PageMetadata {
  const localized = localizedSite[input.locale];
  return {
    title: input.title ?? localized.title,
    description: input.description ?? localized.description,
    canonical: canonicalUrl(input.path, input.locale),
    language: localized.language,
    locale: input.locale,
    alternates: input.index === false ? [] : [
      { language: "ru-KZ", href: canonicalUrl(input.path, "ru") },
      { language: "kk-KZ", href: canonicalUrl(input.path, "kk") },
      { language: "x-default", href: canonicalUrl(input.path, "ru") },
    ],
    image: absoluteAssetUrl(input.image ?? site.socialImage),
    type: input.type ?? "website",
    robots: input.index === false ? "noindex,follow" : "index,follow",
    jsonLd: input.jsonLd,
  };
}

export function organizationJsonLd(locale: Locale): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${site.origin}/#organization`,
    name: site.name,
    legalName: site.legalName,
    url: site.origin,
    logo: absoluteAssetUrl(site.brandImage),
    image: absoluteAssetUrl(site.socialImage),
    description: localizedSite[locale].description,
    telephone: contact.phoneHref.replace("tel:", ""),
    email: contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "ул. Сорокина, 1В",
      addressLocality: "Тараз",
      addressRegion: "Жамбылская область",
      addressCountry: "KZ",
    },
  };
}

function escapeAttribute(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]!);
}

/** Safe for inline application/ld+json; product copy cannot terminate the script. */
export function serializeJsonLd(value: JsonLd): string {
  return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, (character) =>
    `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

/** Shared by static rendering and client navigation, without a head-management dependency. */
export function renderHead(metadata: PageMetadata): string {
  const attr = escapeAttribute;
  const ogLocale = localizedSite[metadata.locale].ogLocale;
  const otherLocale = localizedSite[metadata.locale === "ru" ? "kk" : "ru"].ogLocale;
  return [
    `<title data-arzu-seo>${attr(metadata.title)}</title>`,
    `<meta data-arzu-seo name="description" content="${attr(metadata.description)}" />`,
    `<meta data-arzu-seo name="robots" content="${metadata.robots}" />`,
    `<link data-arzu-seo rel="canonical" href="${attr(metadata.canonical)}" />`,
    ...metadata.alternates.map(({ language, href }) =>
      `<link data-arzu-seo rel="alternate" hreflang="${attr(language)}" href="${attr(href)}" />`),
    `<meta data-arzu-seo property="og:site_name" content="${site.name}" />`,
    `<meta data-arzu-seo property="og:title" content="${attr(metadata.title)}" />`,
    `<meta data-arzu-seo property="og:description" content="${attr(metadata.description)}" />`,
    `<meta data-arzu-seo property="og:type" content="${metadata.type}" />`,
    `<meta data-arzu-seo property="og:locale" content="${ogLocale}" />`,
    `<meta data-arzu-seo property="og:locale:alternate" content="${otherLocale}" />`,
    `<meta data-arzu-seo property="og:url" content="${attr(metadata.canonical)}" />`,
    `<meta data-arzu-seo property="og:image" content="${attr(metadata.image)}" />`,
    `<meta data-arzu-seo name="twitter:card" content="summary_large_image" />`,
    `<meta data-arzu-seo name="twitter:title" content="${attr(metadata.title)}" />`,
    `<meta data-arzu-seo name="twitter:description" content="${attr(metadata.description)}" />`,
    `<meta data-arzu-seo name="twitter:image" content="${attr(metadata.image)}" />`,
    ...(metadata.jsonLd ? [`<script data-arzu-seo type="application/ld+json">${serializeJsonLd(metadata.jsonLd)}</script>`] : []),
  ].join("\n");
}
