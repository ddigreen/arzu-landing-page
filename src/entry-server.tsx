import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.js";
import { AppShell } from "./App";
import { products } from "./data/products";
import { recipes } from "./data/recipes";
import { getPageMetadata } from "./lib/page-metadata";
import { renderHead, alternatePath } from "./lib/seo";
import { localizedProduct } from "./lib/localized-content";

export const paths = ["/", "/products/", "/recipes/", "/business/", ...products.map((p) => `/products/${p.slug}/`), ...recipes.map((r) => `/recipes/${r.slug}/`)];
export const routes = paths.flatMap((path) => [alternatePath(path, "ru"), alternatePath(path, "kk")]);
export function renderPage(url: string) {
  const metadata = getPageMetadata(url);
  return { html: renderToString(<StaticRouter location={url}><AppShell /></StaticRouter>), head: renderHead(metadata), language: metadata.language };
}
export function catalogueCsv(locale: "ru" | "kk") {
  const quote = (value: string) => `"${value.replace(/"/g, '""')}"`;
  const header = locale === "kk" ? ["Өнім", "Қаптама салмағы", "Сипаттамасы", "Сілтеме"] : ["Продукт", "Фасовка", "Описание", "Страница"];
  return "\uFEFF" + [header, ...products.map((product) => { const p = localizedProduct(product, locale); return [p.name, p.weight, p.description, `https://arzu.com.kz${alternatePath(`/products/${p.slug}/`, locale)}`]; })].map((row) => row.map(quote).join(";")).join("\r\n");
}
