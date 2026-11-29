type OriginEnvironment = Record<string, string | undefined>;

export function isAllowedLeadOrigin(origin: string | null, env: OriginEnvironment): boolean {
  if (!origin) return false;
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  // Origin headers must be serialized origins, never URL paths or credentials.
  if (url.origin !== origin || url.username || url.password) return false;
  if (origin === "https://arzu.com.kz" || origin === "https://www.arzu.com.kz") return true;
  const production = env.VERCEL_ENV ? env.VERCEL_ENV === "production" : env.NODE_ENV === "production";
  if (!production && url.protocol === "http:" && url.hostname === "localhost") return true;
  if (url.protocol !== "https:" || url.port || !url.hostname.endsWith(".vercel.app")) return false;
  // Only Vercel's server-side values for THIS deployment/branch are trusted.
  return [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL].some((host) => {
    if (!host) return false;
    try {
      const own = new URL(host.includes("://") ? host : `https://${host}`);
      return own.origin === origin && own.protocol === "https:" && !own.port &&
        !own.username && !own.password && own.hostname.endsWith(".vercel.app") &&
        own.pathname === "/" && !own.search && !own.hash;
    } catch {
      return false;
    }
  });
}

export function resolveLeadPage(page: string, env: OriginEnvironment): { href: string | null; text: string } {
  const url = new URL(page); // The shared submission schema has already validated this URL.
  if (isAllowedLeadOrigin(url.origin, env)) return { href: url.href, text: url.href };

  // Never include a foreign origin, query or fragment in notifications. Limit
  // only this untrusted path so a full 2000-character message still fits Telegram.
  const path = url.pathname.length > 500 ? `${url.pathname.slice(0, 499)}…` : url.pathname;
  // A hostile path can itself contain a URL or email. These invisible separators
  // keep it readable while preventing mail clients from auto-linking those parts.
  return { href: null, text: path.replace(/[.:@]/g, "$&\u200b") };
}
