import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import { COUNTRY_MAPS } from "@/data/countryMaps";
import {
  cities, countryFlags, countryNames, countryShort, countryNamesKk, countryShortKk,
  cityNamesKk, totalCountries, uniquePartnerCount, totalOutlets, type CountryCode, type City,
} from "@/data/store-network";
import { contact } from "@/config/contact";
import { useLocale } from "@/lib/locale";
import { ruPlural } from "@/lib/plural";
import "./StoreMapSection.css";

const copyByLocale = {
  ru: {
    eyebrow: "ARZU · География присутствия",
    title: "От нашего дастархана — к вашему",
    description: "Выберите страну и город — познакомьтесь с нашими партнёрами и уточните, где купить ARZU.",
    country: "Страна", city: "Город или регион", partners: "Партнёры", network: "Точек в сети",
    viewPartners: "Смотреть партнёров",
    production: "Производство ARZU", presence: "Регион присутствия", partnerNetwork: "Партнёрская сеть",
    coverage: "точек в партнёрских сетях", locations: "локаций", countries: "стран", partnerCount: "партнёров",
    coverageTitle: "Точки партнёрских сетей",
    buy: "Уточнить, где купить", phone: "Позвонить производителю", map: "Карта присутствия ARZU",
    mapHint: "Нажмите на точку — откроется карточка города с партнёрами.",
    popupEyebrow: "ARZU · Рядом с вами", closePopup: "Закрыть карточку города", backToMap: "Вернуться к карте",
    availability: "Наличие продукции и адреса магазинов уточняйте у производителя.",
    source: "По списку партнёров на 05.01.2026. Числа относятся к охвату партнёрских сетей.",
    germany: "Данные относятся к сети партнёра в Германии, без привязки к адресу отдельного магазина.",
  },
  kk: {
    eyebrow: "ARZU · Біздің географиямыз",
    title: "Дастарханымыздан — дастарханыңызға",
    description: "Ел мен қаланы таңдаңыз — серіктестерімізбен танысып, ARZU өнімдерін қайдан сатып алуға болатынын нақтылаңыз.",
    country: "Ел", city: "Қала немесе өңір", partners: "Серіктестер", network: "Желідегі нүктелер",
    viewPartners: "Серіктестерді көру",
    production: "ARZU өндірісі", presence: "Өнім ұсынылатын өңір", partnerNetwork: "Серіктес желісі",
    coverage: "серіктес желілеріндегі сауда нүктесі", locations: "локация", countries: "ел", partnerCount: "серіктес",
    coverageTitle: "Серіктес желілерінің нүктелері",
    buy: "Сату орнын нақтылау", phone: "Өндірушіге қоңырау шалу", map: "ARZU өнімдері ұсынылатын өңірлер картасы",
    mapHint: "Нүктені басыңыз — қала мен серіктестер туралы ақпарат ашылады.",
    popupEyebrow: "ARZU · Сізге жақын", closePopup: "Қала туралы ақпаратты жабу", backToMap: "Картаға оралу",
    availability: "Өнімнің бар-жоғын және дүкен мекенжайларын өндірушіден нақтылаңыз.",
    source: "05.01.2026 күнгі серіктестер тізімі бойынша. Сандар серіктес желілерінің қамту ауқымын көрсетеді.",
    germany: "Деректер Германиядағы серіктес желісіне қатысты, жеке дүкеннің мекенжайын көрсетпейді.",
  },
} as const;

const labels: Record<number, { x: number; y: number; side?: "left"; major?: boolean }> = {
  1: { x: 12, y: -27, major: true }, 2: { x: -12, y: 12, side: "left" },
  3: { x: -12, y: -27, side: "left" }, 4: { x: -12, y: -27, side: "left" },
  5: { x: 12, y: -8, major: true }, 6: { x: 12, y: 7, major: true },
  7: { x: 12, y: -26, major: true }, 8: { x: -12, y: 10, side: "left", major: true },
  9: { x: 12, y: -8 }, 10: { x: -12, y: -27, side: "left" },
  11: { x: -12, y: 7, side: "left" }, 12: { x: 12, y: -27 },
  13: { x: 12, y: -27 }, 14: { x: -12, y: -27, side: "left" },
  15: { x: 12, y: 9 }, 16: { x: -12, y: -27, side: "left" }, 17: { x: 12, y: 9 },
};

export default function StoreMapSection() {
  const locale = useLocale();
  const copy = copyByLocale[locale];
  const isKazakh = locale === "kk";
  const displayCountries = isKazakh ? countryNamesKk : countryNames;
  const shortCountries = isKazakh ? countryShortKk : countryShort;
  const cityName = (city: City) => isKazakh ? cityNamesKk[city.name] ?? city.name : city.name;
  const [activeCountry, setActiveCountry] = useState<CountryCode>("KZ");
  const [selectedCity, setSelectedCity] = useState<City>(cities[0]);
  const [popupOpen, setPopupOpen] = useState(false);
  const popupOpener = useRef<HTMLElement | null>(null);
  const cityPicker = useRef<HTMLSelectElement>(null);
  const reduceMotion = useReducedMotion();
  const filteredCities = cities.filter((city) => city.country === activeCountry);
  const map = COUNTRY_MAPS[activeCountry];
  // Same thousands separator in both languages; see StrategySection for why not kk-KZ.
  const format = (value: number) => value.toLocaleString("ru-RU");
  const locationCount = (count: number) => {
    if (isKazakh) return `${count} ${copy.locations}`;
    const label = count % 100 >= 11 && count % 100 <= 14 ? "локаций"
      : count % 10 === 1 ? "локация" : count % 10 >= 2 && count % 10 <= 4 ? "локации" : "локаций";
    return `${count} ${label}`;
  };
  const chooseCountry = (country: CountryCode) => {
    setActiveCountry(country);
    setSelectedCity(cities.find((city) => city.country === country)!);
  };
  const openCity = (city: City, opener: HTMLElement) => {
    popupOpener.current = opener;
    setSelectedCity(city);
    setPopupOpen(true);
  };
  const handleMapClick = (event: MouseEvent<HTMLDivElement>) => {
    // Native keyboard and assistive-technology activation selects its own button.
    if (event.detail === 0 || activeCountry === "DE") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const nearest = filteredCities.reduce<{ city: City; distance: number } | null>((closest, city) => {
      const point = map.cities[city.name];
      if (!point) return closest;
      const distance = Math.hypot(x - point.x / 800 * bounds.width, y - point.y / 450 * bounds.height);
      return !closest || distance < closest.distance ? { city, distance } : closest;
    }, null);
    // Resolve overlapping hit areas by distance, so every visible point remains selectable.
    if (nearest && nearest.distance <= 32) {
      const target = event.currentTarget.querySelector<HTMLButtonElement>(`[data-city-id="${nearest.city.id}"]`);
      target?.focus({ preventScroll: true });
      openCity(nearest.city, target ?? event.currentTarget);
    }
  };
  const selectedLocation = activeCountry === "DE" ? shortCountries.DE : `${shortCountries[activeCountry]}, ${cityName(selectedCity)}`;
  const request = isKazakh
    ? `Сәлеметсіз бе! ${selectedLocation}: ARZU өнімдерін қайдан сатып алуға болады?`
    : `Здравствуйте! Подскажите, где купить продукцию ARZU: ${selectedLocation}?`;

  return (
    <section id="stores" className="section-padding bg-background" aria-labelledby="network-title">
      <div className="container-wide">
        <div className="arzu-network">
          <header className="arzu-network__heading">
            <div>
              <p className="arzu-network__eyebrow">{copy.eyebrow}</p>
              <h2 id="network-title">{copy.title}</h2>
              <p className="arzu-network__description">{copy.description}</p>
            </div>
            <div className="arzu-network__picker">
              <label htmlFor="network-city">{copy.city}</label>
              <select ref={cityPicker} id="network-city" value={selectedCity.id} onChange={(event) => setSelectedCity(cities.find((city) => city.id === Number(event.target.value))!)} aria-controls="network-city-details">
                {filteredCities.map((city) => <option key={city.id} value={city.id}>{cityName(city)}</option>)}
              </select>
              <button type="button" className="arzu-network__view-partners" aria-haspopup="dialog" aria-expanded={popupOpen} onClick={(event) => openCity(selectedCity, event.currentTarget)}>{copy.viewPartners} ({selectedCity.partners.length}) <ArrowUpRight size={14} aria-hidden="true" /></button>
            </div>
          </header>

          <LayoutGroup id="arzu-network-countries">
            <div className="arzu-network__countries" role="group" aria-label={copy.country}>
              {(Object.keys(countryFlags) as CountryCode[]).map((country) => <button key={country} type="button" aria-pressed={activeCountry === country} onClick={() => chooseCountry(country)}>
                {activeCountry === country && <motion.span className="arzu-network__country-indicator" layoutId="active-country" initial={false} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="arzu-network__country-text"><span aria-hidden="true">{countryFlags[country]}</span>{shortCountries[country]}</span>
              </button>)}
            </div>
          </LayoutGroup>

          <div className="arzu-network__map-heading"><h3>{displayCountries[activeCountry]}</h3><span>{locationCount(filteredCities.length)}</span></div>
          <div key={activeCountry} className="arzu-network__canvas" role="group" aria-label={`${copy.map}: ${displayCountries[activeCountry]}`} onClick={handleMapClick}>
            <svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"><path d={map.path} /></svg>
            {activeCountry !== "DE" && filteredCities.map((city, index) => {
              const point = map.cities[city.name];
              if (!point) return null;
              const active = city.id === selectedCity.id;
              const label = labels[city.id] ?? { x: 12, y: -27, major: true };
              return <div key={city.id} className={`arzu-network__place${active ? " is-selected" : ""}${city.id === 1 ? " is-production" : ""}${point.x > 600 ? " is-near-east" : point.x < 200 ? " is-near-west" : ""}`} style={{ left: `${point.x / 8}%`, top: `${point.y / 4.5}%`, "--pin-delay": `${index * 24}ms` } as CSSProperties}>
                <span key={`${city.id}-${active}`} className="arzu-network__mark" aria-hidden="true" />
                <button type="button" className="arzu-network__target" data-city-id={city.id} aria-label={cityName(city)} aria-pressed={active} aria-haspopup="dialog" aria-expanded={active && popupOpen} aria-controls="network-city-details" onClick={(event) => { if (event.detail === 0) openCity(city, event.currentTarget); }} />
                <button type="button" tabIndex={-1} className={`arzu-network__map-label${label.major ? " is-major" : ""}${label.side === "left" ? " is-left" : ""}`} style={{ left: label.x, top: label.y }} onClick={(event) => {
                  event.stopPropagation();
                  const target = event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(".arzu-network__target");
                  openCity(city, target ?? event.currentTarget);
                }}>{cityName(city)}</button>
              </div>;
            })}
          </div>
          <div className="arzu-network__map-footer"><p>{activeCountry === "DE" ? copy.germany : copy.mapHint}</p>{activeCountry !== "DE" && <div className="arzu-network__legend">{activeCountry === "KZ" && <span><span className="arzu-network__legend-origin" aria-hidden="true" />{copy.production}</span>}<span><span className="arzu-network__legend-region" aria-hidden="true" />{copy.presence}</span></div>}</div>

          <article id="network-city-details" className="arzu-network__details" aria-live="polite" aria-atomic="true">
            <div className="arzu-network__location">
              <p className="arzu-network__role">{selectedCity.id === 1 ? copy.production : activeCountry === "DE" ? copy.partnerNetwork : copy.presence}</p>
              <h3>{cityName(selectedCity)}</h3>
              <p className="arzu-network__coverage">{copy.coverageTitle}: <strong>{format(selectedCity.totalOutlets)}</strong></p>
              <p className="arzu-network__availability">{activeCountry === "DE" ? copy.germany : copy.availability}</p>
              <a className="arzu-network__action" href={`${contact.whatsappHref}?text=${encodeURIComponent(request)}`} target="_blank" rel="noopener noreferrer">{copy.buy}<ArrowUpRight size={18} aria-hidden="true" /></a>
              <a className="arzu-network__phone" href={contact.phoneHref} aria-label={`${copy.phone}: ${contact.phoneDisplay}`}>{contact.phoneDisplay}</a>
            </div>
            <div className="arzu-network__partners">
              <div className="arzu-network__table-heading"><h4>{copy.partners}</h4><span>{copy.network}</span></div>
              <dl>{selectedCity.partners.map((partner) => <div key={partner.name}><dt>{partner.name}</dt><dd>{isKazakh ? partner.outlets.replace("маркета", "дүкен") : partner.outlets}</dd></div>)}</dl>
            </div>
          </article>
          <div className="arzu-network__totals"><span><strong>{totalCountries}</strong> {isKazakh ? copy.countries : ruPlural(totalCountries, ["страна", "страны", "стран"])}</span><span>{locationCount(cities.length)}</span><span><strong>{uniquePartnerCount}</strong> {isKazakh ? copy.partnerCount : ruPlural(uniquePartnerCount, ["партнёр", "партнёра", "партнёров"])}</span><span><strong>{format(totalOutlets)}</strong> {copy.coverage}</span></div>
          <p className="arzu-network__source">{copy.source} {copy.availability}</p>
        </div>
      </div>

      <Dialog.Root open={popupOpen} onOpenChange={setPopupOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="arzu-network-popup__overlay" />
          <Dialog.Content className="arzu-network-popup__content" onCloseAutoFocus={(event) => {
            event.preventDefault();
            const opener = popupOpener.current;
            (opener?.isConnected ? opener : cityPicker.current)?.focus({ preventScroll: true });
          }}>
            <div className="arzu-network-popup__sheet-handle" aria-hidden="true" />
            <svg className="arzu-network-popup__accent" width="130" height="80" viewBox="0 0 130 80" fill="none" aria-hidden="true"><path d="M65 72V34c0-19-25-23-25-7 0 12 17 12 17 1M65 53V34c0-19 25-23 25-7 0 12-17 12-17 1M65 63C49 63 23 54 23 38c0-15-20-15-20-2 0 10 12 13 16 6M65 63c16 0 42-9 42-25 0-15 20-15 20-2 0 10-12 13-16 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" /></svg>
            <div className="arzu-network-popup__topline">
              <p className="arzu-network-popup__eyebrow">{copy.popupEyebrow}</p>
              <Dialog.Close className="arzu-network-popup__close" aria-label={copy.closePopup}><X size={20} aria-hidden="true" /></Dialog.Close>
            </div>
            <Dialog.Title className="arzu-network-popup__city">{cityName(selectedCity)}</Dialog.Title>
            <Dialog.Description className="arzu-network-popup__country"><span aria-hidden="true">{countryFlags[activeCountry]}</span> {displayCountries[activeCountry]} · {selectedCity.id === 1 ? copy.production : activeCountry === "DE" ? copy.partnerNetwork : copy.presence}</Dialog.Description>
            <div className="arzu-network-popup__stats">
              <div><strong>{format(selectedCity.totalOutlets)}</strong><span>{copy.coverageTitle}</span></div>
              <div><strong>{selectedCity.partners.length.toString().padStart(2, "0")}</strong><span>{copy.partners}</span></div>
            </div>
            <div className="arzu-network-popup__partners">
              <div className="arzu-network-popup__table-heading"><h4>{copy.partners}</h4><span>{copy.network}</span></div>
              <dl>{selectedCity.partners.map((partner, index) => <div key={partner.name} style={{ "--row-delay": `${100 + index * 45}ms` } as CSSProperties}><dt>{partner.name}</dt><dd>{isKazakh ? partner.outlets.replace("маркета", "дүкен") : partner.outlets}</dd></div>)}</dl>
            </div>
            <p className="arzu-network-popup__availability">{activeCountry === "DE" ? copy.germany : copy.availability}</p>
            <div className="arzu-network-popup__actions">
              <a className="arzu-network-popup__primary" href={`${contact.whatsappHref}?text=${encodeURIComponent(request)}`} target="_blank" rel="noopener noreferrer">{copy.buy}<ArrowUpRight size={18} aria-hidden="true" /></a>
              <Dialog.Close className="arzu-network-popup__secondary">{copy.backToMap}</Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
