import { useState, useEffect, useCallback, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import sliderWheat from "@/assets/optimized/slider-wheat-1920.webp";
import sliderFactory from "@/assets/optimized/slider-factory-1920.webp";
import heroBeshbarmak from "@/assets/optimized/hero-beshbarmak-1920.webp";
import heroArzuBrand from "@/assets/optimized/hero-arzu-brand-1362.webp";
import { getCoverImageSizes, getResponsiveImage } from "@/lib/responsive-images";
import { useLocale } from "@/lib/locale";
import "./HeroSlider.css";

const AUTOPLAY_DURATION = 5000;

const slides = [
  {
    image: heroArzuBrand,
    title: "",
    subtitle: "",
    description: "",
    hideText: true,
  },
  {
    image: heroBeshbarmak,
    title: "Народные традиции",
    subtitle: "На вашем столе",
    description: "Ведущий производитель макаронных изделий в Казахстане с 2002 года",
    hideText: false,
  },
  {
    image: sliderWheat,
    title: "Казахстанская пшеница",
    subtitle: "Высшее качество",
    description: "Мы используем только лучшую отечественную пшеницу твёрдых сортов",
    hideText: false,
  },
  {
    image: sliderFactory,
    title: "Современное производство",
    subtitle: "Итальянские технологии",
    description: "Передовое оборудование в сочетании с традиционными рецептами",
    hideText: false,
  },
];

const kazakhSlideText = [
  { title: "", subtitle: "", description: "" },
  {
    title: "Ұлттық дәстүрлер",
    subtitle: "Дастарханыңызда",
    description: "2002 жылдан бері Қазақстанда макарон өнімдерін шығаратын жетекші өндіруші",
  },
  {
    title: "Қазақстандық бидай",
    subtitle: "Жоғары сапа",
    description: "Біз отандық қатты сортты бидайдың ең жақсысын ғана пайдаланамыз",
  },
  {
    title: "Заманауи өндіріс",
    subtitle: "Итальяндық технологиялар",
    description: "Озық жабдық пен дәстүрлі рецепттердің үйлесімі",
  },
];

const HeroSlider = () => {
  const locale = useLocale();
  const localSlides = locale === "kk"
    ? slides.map((slide, index) => ({ ...slide, ...kazakhSlideText[index] }))
    : slides;
  const copy = locale === "kk" ? {
    heading: "АРЗУ — жайма, кеспе және ұн",
    brandLead: "Тараздан жайма, кеспе, макарон және ұн",
    imageAlt: "АРЗУ — ұлттық дастарқан өнері",
    since: "2002 жылдан бері",
    products: "Өнімдеріміз",
    details: "Толығырақ",
    contact: "Бізбен байланысу",
    previous: "Алдыңғы слайд",
    next: "Келесі слайд",
    controls: "Слайдтарды басқару",
    slide: (index: number) => `${index + 1}-слайд`,
  } : {
    heading: "АРЗУ — жайма, лапша и мука",
    brandLead: "Жайма, лапша, макароны и мука из Тараза",
    imageAlt: "АРЗУ — искусство национального застолья",
    since: "С 2002 года",
    products: "Наша продукция",
    details: "Подробнее",
    contact: "Связаться с нами",
    previous: "Предыдущий слайд",
    next: "Следующий слайд",
    controls: "Управление слайдами",
    slide: (index: number) => `Слайд ${index + 1}`,
  };
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loadedSlides, setLoadedSlides] = useState<number[]>([0]);
  const [pageLoaded, setPageLoaded] = useState(false);
  const [cycle, setCycle] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const remainingTime = useRef(AUTOPLAY_DURATION);
  const isRunning = !reducedMotion && isInView && isPageVisible;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      setReducedMotion(preference.matches);
    };
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    const updateVisibility = () => setIsPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      setIsInView(entry.isIntersecting && entry.intersectionRatio >= 0.15);
    }, { threshold: 0.15 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (document.readyState === "complete") { setPageLoaded(true); return; }
    const onLoad = () => setPageLoaded(true);
    window.addEventListener("load", onLoad, { once: true });
    return () => window.removeEventListener("load", onLoad);
  }, []);

  useEffect(() => {
    // Once the page has loaded (so it never competes with the first screen), also
    // mount the next slide's photo (hidden, lazy) so the crossfade lands on a ready image.
    const wanted = pageLoaded ? [currentSlide, (currentSlide + 1) % slides.length] : [currentSlide];
    setLoadedSlides((previous) => wanted.every((index) => previous.includes(index))
      ? previous
      : [...new Set([...previous, ...wanted])]);
  }, [currentSlide, pageLoaded]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setCycle((previous) => previous + 1);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setCycle((previous) => previous + 1);
  }, []);

  useEffect(() => {
    remainingTime.current = AUTOPLAY_DURATION;
  }, [cycle]);

  useEffect(() => {
    if (!isRunning) return;
    const startedAt = performance.now();
    const timer = window.setTimeout(nextSlide, remainingTime.current);
    return () => {
      window.clearTimeout(timer);
      remainingTime.current = Math.max(0, remainingTime.current - (performance.now() - startedAt));
    };
  }, [cycle, isRunning, nextSlide]);

  const scrollToSection = (id: string) => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  const actions = (
    <div className="arzu-hero__actions flex flex-col sm:flex-row items-center justify-center gap-4">
      <button
        className="btn-primary text-lg px-8 py-4"
        onClick={() => scrollToSection("products")}
      >
        {copy.products}
      </button>
      <button
        className="text-lg px-8 py-4 border border-card/30 rounded-lg text-card hover:bg-card/10 backdrop-blur-sm transition-all"
        onClick={() => scrollToSection("about")}
      >
        {copy.details}
      </button>
      <a href="#contact-form" className="arzu-hero__contact">
        {copy.contact}
      </a>
    </div>
  );

  return (
    <section
      ref={sectionRef}
      id="home"
      data-hero-tone={localSlides[currentSlide].hideText ? "light" : "dark"}
      className="arzu-hero relative h-screen overflow-hidden"
    >
      <h1 className="sr-only">{copy.heading}</h1>
      {localSlides.map((slide, index) => (
        <div
          key={index}
          aria-hidden={index !== currentSlide}
          className={`arzu-hero__slide absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none ${
            index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
          }`}
        >
          <div className={`absolute inset-0${slide.hideText ? " arzu-hero__layer--brand" : ""}`}>
            {slide.hideText && (
              <img
                {...getResponsiveImage(slide.image)}
                sizes="200px"
                alt=""
                aria-hidden="true"
                className="arzu-hero__brand-backdrop absolute inset-0 w-full h-full object-cover scale-110 blur-xl md:hidden"
                loading="lazy"
                decoding="async"
              />
            )}
            {(index === currentSlide || loadedSlides.includes(index)) && (
              <img
                {...getResponsiveImage(slide.image)}
                sizes={slide.hideText ? `(max-width: 767px) 200px, ${getCoverImageSizes(slide.image)}` : getCoverImageSizes(slide.image)}
                alt={slide.hideText ? copy.imageAlt : ""}
                key={index === currentSlide ? `active-${cycle}` : `resting-${index}`}
                className={`relative w-full h-full object-center ${slide.hideText ? "arzu-hero__brand object-contain md:object-cover" : "arzu-hero__photo object-cover"}`}
                data-active={index === currentSlide}
                style={slide.hideText ? undefined : { animationPlayState: isRunning ? "running" : "paused" }}
                loading={index === currentSlide ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                decoding="async"
              />
            )}
            {/* Same darkening as the photo slides; on desktop the brand slide stays a clean image. */}
            <div className={`absolute inset-0 bg-gradient-to-b from-charcoal/70 via-charcoal/50 to-charcoal/80${slide.hideText ? " md:hidden" : ""}`} />
          </div>

          {/* Phones: the wide signboard cannot fill a portrait screen, so the brand slide
              uses the same template as the photo slides, with the signboard as its title. */}
          {index === currentSlide && slide.hideText && (
            <div className="arzu-hero__content relative z-10 h-full flex items-center justify-center md:hidden">
              <div className="container-wide text-center text-card">
                <div key={cycle} className="arzu-hero__copy max-w-4xl mx-auto">
                  <div className="arzu-hero__badge inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30">
                    <span className="arzu-hero__badge-dot w-2 h-2 rounded-full bg-primary" />
                    <span className="text-sm font-medium text-primary">{copy.since}</span>
                  </div>
                  <img
                    {...getResponsiveImage(slide.image)}
                    sizes="200px"
                    alt={copy.imageAlt}
                    className="arzu-hero__emblem"
                    loading="lazy"
                    decoding="async"
                  />
                  <p className="arzu-hero__description text-card/80 max-w-2xl mx-auto font-light">
                    {copy.brandLead}
                  </p>
                  {actions}
                </div>
              </div>
            </div>
          )}

          {index === currentSlide && !slide.hideText && (
            <div className="arzu-hero__content relative z-10 h-full flex items-center justify-center">
              <div className="container-wide text-center text-card">
                <div key={cycle} className="arzu-hero__copy max-w-4xl mx-auto">
                  <div className="arzu-hero__badge inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/20 backdrop-blur-sm border border-primary/30">
                    <span className="arzu-hero__badge-dot w-2 h-2 rounded-full bg-primary" />
                    <span className="text-sm font-medium text-primary">
                      {copy.since}
                    </span>
                  </div>

                  <div className="arzu-hero__line-mask">
                    <h2 className="arzu-hero__title font-display font-bold">
                      {slide.title}
                    </h2>
                  </div>
                  <div className="arzu-hero__line-mask arzu-hero__line-mask--subtitle">
                    <p className="arzu-hero__subtitle font-display font-bold text-primary">
                      {slide.subtitle}
                    </p>
                  </div>

                  <p className="arzu-hero__description text-card/80 max-w-2xl mx-auto font-light">
                    {slide.description}
                  </p>

                  {actions}
                </div>
              </div>
            </div>
          )}
        </div>
      ))}

      <button
        type="button"
        className="arzu-hero__arrow arzu-hero__arrow--previous"
        onClick={prevSlide}
        aria-label={copy.previous}
      >
        <ChevronLeft size={48} strokeWidth={1.5} className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]" />
      </button>
      <button
        type="button"
        className="arzu-hero__arrow arzu-hero__arrow--next"
        onClick={nextSlide}
        aria-label={copy.next}
      >
        <ChevronRight size={48} strokeWidth={1.5} className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]" />
      </button>

      <div className="arzu-hero__pagination" role="group" aria-label={copy.controls}>
        <div className="arzu-hero__dots">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className="arzu-hero__dot"
              data-active={index === currentSlide}
              onClick={() => {
                setCurrentSlide(index);
                setCycle((previous) => previous + 1);
              }}
              aria-current={index === currentSlide ? "true" : undefined}
              aria-label={copy.slide(index)}
            >
              <span className="arzu-hero__dot-track" aria-hidden="true">
                {index === currentSlide && <span key={cycle} className="arzu-hero__progress" style={{ animationDuration: `${AUTOPLAY_DURATION}ms`, animationPlayState: isRunning ? "running" : "paused" }} />}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSlider;
