import type { ReactNode } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { localPath, ui, useLocale } from "@/lib/locale";
import { useLocation } from "react-router-dom";
export default function PageLayout({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const isProduct = /\/products\/[^/]+\/?$/.test(useLocation().pathname);
  return <div className="min-h-screen bg-background text-foreground"><Header /><main className="pt-28 pb-16"><div className="container-wide"><div className="mb-8"><a className="text-sm text-muted-foreground underline underline-offset-4" href={localPath(locale, isProduct ? "/products/" : "/")}>← {isProduct ? ui[locale].back : ui[locale].home}</a></div>{children}</div></main><Footer /><WhatsAppButton /></div>;
}
