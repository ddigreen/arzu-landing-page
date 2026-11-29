import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";

// npm test runs source/unit checks; this release check is explicitly run after npm run build.
const releaseTest = process.env.SITE_BUILD_CHECK === "1" ? test : test.skip;
const output = resolve("dist");
const origin = "https://arzu.com.kz";

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
}
function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(([tag]) => attributes(tag));
}
function staticFile(url) {
  const path = new URL(url, origin).pathname;
  assert.ok(path.endsWith("/"), `Route must have a trailing slash: ${url}`);
  return resolve(output, `.${path}`, "index.html");
}

releaseTest("both home pages retain the same sections and the interactive guest calculator", async () => {
  const expected = ["home", "about", "production", "strategy", "products", "recipes", "stores", "certificates", "calculator", "partners", "contact"];
  for (const path of ["/", "/kk/"]) {
    const html = await readFile(staticFile(`${origin}${path}`), "utf8");
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
    assert.deepEqual(tags(main, "section").map((section) => section.id), expected,
      `A home section was dropped or reordered on ${path}`);
    const slider = tags(html, "span").find((element) => element.role === "slider");
    assert.ok(slider, `The guest slider is missing on ${path}`);
    assert.equal(slider["aria-valuemin"], "5");
    assert.equal(slider["aria-valuemax"], "100");
    assert.match(main, /<output\b[^>]*>10<\/output>/, `The default guest count is missing on ${path}`);
    assert.equal(slider["aria-label"], path === "/kk/" ? "Қонақ саны" : "Количество гостей");
    assert.ok(tags(html, "button").some((button) => button.role === "switch" && button["aria-checked"] === "false"),
      `The appetite control is missing on ${path}`);
  }
});

releaseTest("every sitemap route ships useful HTML, unique metadata and reciprocal language links", async () => {
  const sitemap = await readFile(resolve(output, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  const routes = new Set(urls);
  assert.equal(routes.size, urls.length, "Sitemap contains duplicate URLs");
  for (const required of ["/", "/kk/", "/business/", "/kk/business/"]) {
    assert.ok(routes.has(`${origin}${required}`), `Sitemap is missing ${required}`);
  }
  assert.ok(urls.some((url) => url.startsWith(`${origin}/products/`)), "Product pages missing");
  assert.ok(urls.some((url) => url.startsWith(`${origin}/recipes/`)), "Recipe pages missing");

  const titles = new Set();
  for (const url of urls) {
    assert.equal(new URL(url).origin, origin);
    const html = await readFile(staticFile(url), "utf8");
    const head = html.match(/<head>([\s\S]*?)<\/head>/i)?.[1] ?? "";
    const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? "";
    assert.ok(body.length > 1000 && /<h1\b/i.test(body), `${url} is an empty JavaScript shell`);
    assert.equal((body.match(/<h1\b/gi) ?? []).length, 1, `${url} must have one primary heading`);
    assert.ok(!head.includes("arzu.kz"), `${url} refers to the obsolete domain`);
    const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
    assert.ok(title?.trim(), `Missing title: ${url}`);
    assert.ok(!titles.has(title), `Duplicate title: ${title}`);
    titles.add(title);
    const links = tags(head, "link");
    const canonical = links.filter((link) => link.rel === "canonical");
    assert.equal(canonical.length, 1, `Expected one canonical on ${url}`);
    assert.equal(canonical[0].href, url);
    const alternates = links.filter((link) => link.rel === "alternate" && link.hreflang);
    const language = url.startsWith(`${origin}/kk/`) ? "kk-KZ" : "ru-KZ";
    assert.deepEqual(new Set(alternates.map((link) => link.hreflang)), new Set(["ru-KZ", "kk-KZ", "x-default"]));
    assert.equal(alternates.find((link) => link.hreflang === language)?.href, url, `Missing self-reference on ${url}`);
    for (const alternate of alternates) {
      assert.ok(routes.has(alternate.href), `Language alternative has no generated page: ${alternate.href}`);
      const translatedHtml = await readFile(staticFile(alternate.href), "utf8");
      assert.equal(tags(translatedHtml, "link").find((link) => link.rel === "alternate" && link.hreflang === language)?.href,
        url, `Language links are not reciprocal between ${url} and ${alternate.href}`);
    }
    const metadata = tags(head, "meta");
    assert.equal(metadata.find((meta) => meta.property === "og:url")?.content, url);
    assert.ok(metadata.find((meta) => meta.name === "description")?.content?.length > 20);
    assert.equal(html.match(/<html[^>]*\blang="([^"]+)"/i)?.[1], language);
    for (const [, structured] of head.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      assert.doesNotThrow(() => JSON.parse(structured), `Invalid JSON-LD: ${url}`);
    }
  }
});

releaseTest("published navigation and images resolve without placeholder links or oversized icons", async () => {
  const sitemap = await readFile(resolve(output, "sitemap.xml"), "utf8");
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  for (const url of urls) {
    const html = await readFile(staticFile(url), "utf8");
    for (const [, opening, form] of html.matchAll(/(<form\b[^>]*>)([\s\S]*?)<\/form>/gi)) {
      assert.equal(attributes(opening).method, "post", `A form must never put visitor data in a GET URL: ${url}`);
      const submit = form.match(/<button\b[^>]*type="submit"[^>]*>/i)?.[0];
      if (submit) {
        assert.match(submit, /\bdisabled(?:="[^"]*")?(?:\s|>)/i,
          `Static forms must wait for their JavaScript handler: ${url}`);
      } else {
        assert.ok(tags(form, "a").some((link) => link.href?.startsWith("https://wa.me/77769189723?text=")),
          `A form without online submission needs a working WhatsApp action: ${url}`);
      }
      assert.match(form, /<noscript>[\s\S]*tel:\+77769189723[\s\S]*<\/noscript>/i,
        `Visitors without JavaScript need a working contact alternative: ${url}`);
    }
    for (const link of tags(html, "a")) {
      assert.notEqual(link.href, "#", `Placeholder link on ${url}`);
      if (link.href?.startsWith("tel:")) {
        assert.equal(link.href, "tel:+77769189723", `Inconsistent telephone on ${url}`);
      }
      if (!link.href || /^(?:mailto:|tel:)/.test(link.href)) continue;
      const destination = new URL(link.href.replace(/&amp;/g, "&"), url);
      if (destination.origin !== origin) continue;
      const target = destination.pathname.endsWith("/") ? staticFile(destination) : resolve(output, `.${destination.pathname}`);
      await access(target);
      if (destination.hash && destination.pathname.endsWith("/")) {
        const targetHtml = destination.pathname === new URL(url).pathname ? html : await readFile(target, "utf8");
        assert.ok(tags(targetHtml, "[a-z][a-z0-9]*").some((element) => element.id === decodeURIComponent(destination.hash.slice(1))),
          `Unresolved anchor ${destination.href} on ${url}`);
      }
    }
    for (const image of tags(html, "img")) {
      if (!image.src || image.src.startsWith("data:")) continue;
      const source = new URL(image.src, origin);
      if (source.origin === origin) await access(resolve(output, `.${source.pathname}`));
    }
  }
  const favicon = await stat(resolve(output, "favicon-32.png"));
  assert.ok(favicon.size < 20_000, "Favicon must be small enough for every navigation");
  const socialImage = await stat(resolve(output, "social-preview.jpg"));
  assert.ok(socialImage.size < 300_000, "Social preview should not ship a multi-megabyte source image");
  const robots = await readFile(resolve(output, "robots.txt"), "utf8");
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
});
