import test from "node:test";
import assert from "node:assert/strict";
import { contact } from "../src/config/contact.ts";
import {
  alternatePath, canonicalUrl, createPageMetadata, organizationJsonLd,
  renderHead, serializeJsonLd,
} from "../src/lib/seo.ts";

test("canonical and language alternatives use the production domain and stable trailing slashes", () => {
  const metadata = createPageMetadata({ locale: "kk", path: "/products/zhaima?from=catalog#details" });
  assert.equal(metadata.canonical, "https://arzu.com.kz/kk/products/zhaima/");
  assert.equal(metadata.language, "kk-KZ");
  assert.deepEqual(metadata.alternates, [
    { language: "ru-KZ", href: "https://arzu.com.kz/products/zhaima/" },
    { language: "kk-KZ", href: "https://arzu.com.kz/kk/products/zhaima/" },
    { language: "x-default", href: "https://arzu.com.kz/products/zhaima/" },
  ]);
  assert.equal(alternatePath("/kk/recipes/beshbarmak/", "ru"), "/recipes/beshbarmak/");
  assert.equal(canonicalUrl("/", "kk"), "https://arzu.com.kz/kk/");
  assert.equal(canonicalUrl("/", "ru"), "https://arzu.com.kz/");
});

test("unknown pages can opt out of indexing without advertising translated alternatives", () => {
  const metadata = createPageMetadata({ locale: "ru", path: "/unknown/", index: false });
  assert.equal(metadata.robots, "noindex,follow");
  assert.deepEqual(metadata.alternates, []);
  assert.match(renderHead(metadata), /name="robots" content="noindex,follow"/);
});

test("the organization data agrees with the public contact configuration", () => {
  const organization = organizationJsonLd("ru");
  assert.equal(organization.telephone, contact.phoneHref.slice(4));
  assert.equal(organization.email, contact.email);
  assert.equal(organization.url, "https://arzu.com.kz");
  assert.equal(organization.logo, "https://arzu.com.kz/brand-image.png");
  assert.equal(organization.address.addressLocality, "Тараз");
  assert.equal(organization.sameAs, undefined);
});

test("page copy and structured data cannot inject tags into the static head", () => {
  const maliciousCopy = 'Жайма "АРЗУ" & <script>alert(1)</script>';
  const jsonLd = { "@type": "Product", name: '</script><img src=x onerror="alert(1)">' };
  const head = renderHead(createPageMetadata({
    locale: "ru", path: "/products/zhaima/", title: maliciousCopy,
    description: maliciousCopy, jsonLd,
  }));
  assert.ok(head.includes("&quot;АРЗУ&quot; &amp; &lt;script&gt;"));
  assert.equal((head.match(/<script/g) ?? []).length, 1);
  assert.equal((head.match(/<\/script>/g) ?? []).length, 1);
  assert.ok(!head.includes("<img"));
  assert.deepEqual(JSON.parse(serializeJsonLd(jsonLd)), jsonLd);
  assert.ok(!head.includes("arzu.kz"));
});

test("sharing metadata follows the actual page and uses a resolvable image URL", () => {
  const metadata = createPageMetadata({
    locale: "ru", path: "/recipes/beshbarmak/", title: "Бешбармак с жаймой АРЗУ",
    description: "Ингредиенты и приготовление.", image: "/assets/recipe.webp", type: "article",
  });
  const head = renderHead(metadata);
  assert.match(head, /property="og:url" content="https:\/\/arzu\.com\.kz\/recipes\/beshbarmak\/"/);
  assert.match(head, /property="og:type" content="article"/);
  assert.match(head, /name="twitter:image" content="https:\/\/arzu\.com\.kz\/assets\/recipe\.webp"/);
});
