import { useEffect, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { products } from "@/data/products";
import { localizedProduct } from "@/lib/localized-content";
import { getResponsiveImage } from "@/lib/responsive-images";
import { localPath, useLocale } from "@/lib/locale";
import "./ProductTransition.css";

type PreviewControls = {
  activeSlug: string | null;
  openProduct: (slug: string, opener: HTMLButtonElement) => void;
  registerPack: (slug: string, element: HTMLImageElement | null) => void;
};

type PackRect = { left: number; top: number; width: number; height: number };
type PackFlight = { id: number; phase: "opening" | "closing"; from: PackRect; to: PackRect; src: string };
const packRect = (element: HTMLImageElement): PackRect => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

export default function ProductPreview({ children }: { children: (controls: PreviewControls) => ReactNode }) {
  const locale = useLocale();
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [packReady, setPackReady] = useState(false);
  const [flight, setFlight] = useState<PackFlight | null>(null);
  const originalProduct = products.find((product) => product.slug === selectedSlug);
  const selectedProduct = originalProduct ? localizedProduct(originalProduct, locale) : null;
  const reduceMotion = useReducedMotion();
  const previewOpener = useRef<HTMLButtonElement | null>(null);
  const sourcePacks = useRef(new Map<string, HTMLImageElement>());
  const destinationPack = useRef<HTMLImageElement>(null);
  const flyingPack = useRef<HTMLImageElement>(null);
  const openingPack = useRef<{ rect: PackRect; src: string } | null>(null);
  const flightPhase = useRef<PackFlight["phase"] | null>(null);
  const flightId = useRef(0);
  const flightFrame = useRef<number | null>(null);

  useEffect(() => () => {
    if (flightFrame.current !== null) cancelAnimationFrame(flightFrame.current);
  }, []);

  useEffect(() => {
    if (!previewOpen) return;
    const settleFlight = () => {
      if (!flightPhase.current) return;
      const closing = flightPhase.current === "closing";
      flightPhase.current = null;
      setFlight(null);
      setPackReady(!closing);
      if (closing) setPreviewOpen(false);
    };
    if (reduceMotion) settleFlight();
    window.addEventListener("resize", settleFlight);
    return () => window.removeEventListener("resize", settleFlight);
  }, [previewOpen, reduceMotion]);

  const finishPreview = () => {
    if (flightFrame.current !== null) cancelAnimationFrame(flightFrame.current);
    flightPhase.current = null;
    setFlight(null);
    setPreviewOpen(false);
    setPackReady(false);
  };

  const registerPack = (slug: string, element: HTMLImageElement | null) => {
    if (element) sourcePacks.current.set(slug, element);
    else sourcePacks.current.delete(slug);
  };

  const openProduct = (slug: string, opener: HTMLButtonElement) => {
    if (!products.some((product) => product.slug === slug)) return;
    // One fixed-position image travels between the actual image boxes, outside
    // the modal's scroll/transform context. The two resting copies stay hidden.
    const source = sourcePacks.current.get(slug);
    openingPack.current = source ? { rect: packRect(source), src: source.currentSrc || source.src } : null;
    previewOpener.current = opener;
    flightPhase.current = null;
    setFlight(null);
    setPackReady(Boolean(reduceMotion) || !source);
    setSelectedSlug(slug);
    setPreviewOpen(true);
  };

  const startOpeningFlight = () => {
    flightFrame.current = requestAnimationFrame(() => {
      const source = openingPack.current;
      const destination = destinationPack.current;
      if (reduceMotion || !source || !destination) {
        setPackReady(true);
        return;
      }
      const to = packRect(destination);
      if (!to.width || !to.height) {
        setPackReady(true);
        return;
      }
      flightPhase.current = "opening";
      setFlight({ id: ++flightId.current, phase: "opening", from: source.rect, to, src: source.src });
    });
  };

  const closePreview = () => {
    if (flightPhase.current === "closing") return;
    const source = selectedSlug ? sourcePacks.current.get(selectedSlug) : null;
    const destination = flyingPack.current ?? destinationPack.current;
    if (reduceMotion || !source?.isConnected || !destination || !packReady && !flight) {
      finishPreview();
      return;
    }
    const from = packRect(destination);
    // A pack scrolled out of a long product sheet closes directly instead of
    // flying in from outside the screen. Resize also keeps the real card target.
    if (from.top + from.height <= 0 || from.top >= window.innerHeight) {
      finishPreview();
      return;
    }
    flightPhase.current = "closing";
    setPackReady(false);
    setFlight({ id: ++flightId.current, phase: "closing", from, to: packRect(source), src: destination.currentSrc || destination.src });
  };

  const finishFlight = (phase: PackFlight["phase"]) => {
    if (flightPhase.current !== phase) return;
    if (phase === "closing") finishPreview();
    else {
      flightPhase.current = null;
      setFlight(null);
      setPackReady(true);
    }
  };

  return <>
    {children({ activeSlug: previewOpen ? selectedSlug : null, openProduct, registerPack })}
      <Dialog.Root open={previewOpen} onOpenChange={(open) => { if (!open) closePreview(); }}>
        <Dialog.Portal>
          <Dialog.Overlay className={`product-transition__overlay${flight?.phase === "closing" ? " is-closing" : ""}`} />
          <Dialog.Content id="product-preview-dialog" className="product-transition__dialog" data-pack-ready={packReady} data-flight-phase={flight?.phase ?? (packReady ? "ready" : "opening")} onOpenAutoFocus={startOpeningFlight} onCloseAutoFocus={(event) => {
          if (previewOpener.current?.isConnected) {
            event.preventDefault();
            previewOpener.current.focus({ preventScroll: true });
          }
        }}>
          {selectedProduct && (
            <>
              <button type="button" className="product-transition__close" aria-label={locale === "kk" ? "Жабу" : "Закрыть"} onClick={closePreview}><X size={20} aria-hidden="true" /></button>
              <div className="product-transition__heading">
                <p className="product-transition__eyebrow">ARZU · {locale === "kk" ? "Дастарханға арналған" : "Для вашего дастархана"}</p>
                <Dialog.Title className="text-2xl sm:text-3xl font-display flex flex-wrap items-center gap-3">
                  {selectedProduct.name}
                  <Badge className="bg-primary text-primary-foreground">{selectedProduct.weight}</Badge>
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  {locale === "kk" ? `${selectedProduct.name} өнімі туралы толық ақпарат` : `Подробная информация о продукте ${selectedProduct.name}`}
                </Dialog.Description>
              </div>
              <div className="flex flex-col gap-6">
                <div className="product-transition__visual">
                  <img
                    ref={destinationPack}
                    {...getResponsiveImage(selectedProduct.image)}
                    sizes="(min-width: 640px) 560px, 85vw"
                    alt={selectedProduct.name}
                    decoding="async"
                    className="product-transition__destination-pack"
                    style={{ visibility: packReady ? "visible" : "hidden" }}
                  />
                </div>
                <div className="product-transition__copy">
                  <h4 className="font-semibold text-foreground mb-2">{locale === "kk" ? "Сипаттамасы" : "Описание"}</h4>
                  <p className="text-muted-foreground leading-relaxed">
                    {selectedProduct.fullDescription}
                  </p>
                </div>
                <div className="product-transition__specs grid grid-cols-2 gap-4">
                  <div className="bg-accent/50 rounded-lg p-4">
                    <span className="text-sm text-muted-foreground">{locale === "kk" ? "Үлес саны" : "Порции"}</span>
                    <p className="font-semibold text-foreground">{selectedProduct.specs.servings}</p>
                  </div>
                  <div className="bg-accent/50 rounded-lg p-4">
                    <span className="text-sm text-muted-foreground">{locale === "kk" ? "Пісіру уақыты" : "Время варки"}</span>
                    <p className="font-semibold text-foreground">{selectedProduct.specs.cookTime}</p>
                  </div>
                  <div className="bg-accent/50 rounded-lg p-4">
                    <span className="text-sm text-muted-foreground">{locale === "kk" ? "Сақтау мерзімі" : "Срок хранения"}</span>
                    <p className="font-semibold text-foreground">{selectedProduct.specs.storage}</p>
                  </div>
                  <div className="bg-accent/50 rounded-lg p-4">
                    <span className="text-sm text-muted-foreground">{locale === "kk" ? "Құрамы" : "Состав"}</span>
                    <p className="font-semibold text-foreground">{selectedProduct.specs.composition}</p>
                  </div>
                </div>
                <a className="product-transition__page-link" href={localPath(locale, `/products/${selectedProduct.slug}/`)}>{locale === "kk" ? "Өнім бетіне өту" : "Открыть страницу продукта"}<ArrowUpRight size={18} aria-hidden="true" /></a>
              </div>
            </>
          )}
          </Dialog.Content>
          {flight && <motion.img key={flight.id} ref={flyingPack} src={flight.src} alt="" aria-hidden="true" draggable={false} className="product-transition__flying-pack" initial={flight.from} animate={flight.to} transition={flight.phase === "opening" ? { duration: .56, ease: [.2, .8, .2, 1] } : { duration: .4, ease: [.4, 0, .2, 1] }} onAnimationComplete={() => finishFlight(flight.phase)} />}
        </Dialog.Portal>
      </Dialog.Root>
  </>;
}
