import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";
import { products } from "../data/products.js";
import { formatPrice } from "../lib/formatters.js";

const STORY_DURATION_MS = 5200;

const STORY_CONFIG = [
  {
    productId: "hempaura-cbd-kapljice-5",
    image: "/hemp-lifestyle.png",
    objectPosition: "object-center",
    title: {
      sl: "CBD kapljice 5 %",
      en: "CBD Drops 5%",
      de: "CBD Tropfen 5 %",
    },
    subtitle: {
      sl: "500 mg CBD · Bio olivno olje",
      en: "500 mg CBD · Organic olive oil",
      de: "500 mg CBD · Bio-Olivenöl",
    },
    alt: {
      sl: "HerbaGallus CBD kapljice 5 % v elegantni embalaži z zlato konopljino ilustracijo",
      en: "HerbaGallus CBD Drops 5% in luxury packaging with gold hemp illustration",
      de: "HerbaGallus CBD Tropfen 5 % in edler Verpackung mit goldener Hanf-Illustration",
    },
  },
  {
    productId: "hempaura-cbg-cvetovi-citrin-15",
    image: "/products/herbagallus-cbd-flower-premium.jpg",
    objectPosition: "object-center",
    title: {
      sl: "CBD vršički White Heaven",
      en: "White Heaven CBD Flowers",
      de: "White Heaven CBD-Blüten",
    },
    subtitle: {
      sl: "6–9 % CBD · 100 % naravni cvet",
      en: "6–9% CBD · 100% outdoor flower",
      de: "6–9 % CBD · 100 % Outdoor-Blüte",
    },
    alt: {
      sl: "HerbaGallus CBD vršički White Heaven 6–9 % iz zunanje slovenske pridelave",
      en: "HerbaGallus White Heaven 6–9% outdoor CBD flowers",
      de: "HerbaGallus White Heaven 6–9 % Outdoor CBD-Blüten",
    },
  },
  {
    productId: "herbagallus-cbd-prerolls-white-heaven-3",
    image: "/products/herbagallus-cbd-prerolls-front-back.jpg",
    objectPosition: "object-center",
    title: {
      sl: "CBD Pre-Rolls (3 kosi)",
      en: "CBD Pre-Rolls (3 pcs)",
      de: "CBD Pre-Rolls (3 Stück)",
    },
    subtitle: {
      sl: "2+1 GRATIS · Brez tobaka",
      en: "2+1 FREE · Tobacco-free",
      de: "2+1 GRATIS · Ohne Tabak",
    },
    alt: {
      sl: "HerbaGallus CBD Pre-Rolls White Heaven — 3 ročno napolnjeni cvetovi brez tobaka",
      en: "HerbaGallus CBD Pre-Rolls White Heaven — 3 hand-filled tobacco-free rolls",
      de: "HerbaGallus CBD Pre-Rolls White Heaven — 3 handgefüllte tabakfreie Rolls",
    },
  },
  {
    productId: "herbagallus-cbd-kapljice-zivali-5",
    image: "/products/herbagallus-cbd-pet-oil-premium.jpg",
    objectPosition: "object-[center_42%]",
    title: {
      sl: "CBD olje za živali",
      en: "CBD Oil for Pets",
      de: "CBD Öl für Tiere",
    },
    subtitle: {
      sl: "2 % & 5 % · Lososovo olje",
      en: "2% & 5% · Cold-pressed salmon oil",
      de: "2 % & 5 % · Kaltgepresstes Lachsöl",
    },
    alt: {
      sl: "HerbaGallus CBD olje za pse in mačke s hladno stiskanim lososovim oljem",
      en: "HerbaGallus CBD oil for dogs and cats with cold-pressed salmon oil",
      de: "HerbaGallus CBD-Öl für Hunde und Katzen mit kaltgepresstem Lachsöl",
    },
  },
];

const UI_COPY = {
  sl: { from: "od", view: "Poglej", prev: "Prejšnji izdelek", next: "Naslednji izdelek", pause: "Pavziraj zgodbo", play: "Nadaljuj zgodbo" },
  en: { from: "from", view: "View", prev: "Previous product", next: "Next product", pause: "Pause story", play: "Play story" },
  de: { from: "ab", view: "Ansehen", prev: "Vorheriges Produkt", next: "Nächstes Produkt", pause: "Story pausieren", play: "Story abspielen" },
};

export default function HeroStoryShowcase({ onSelectProduct }) {
  const { language } = useLanguage();
  const lang = language === "en" || language === "de" ? language : "sl";
  const copy = UI_COPY[lang];

  const slides = useMemo(() => {
    return STORY_CONFIG.map((cfg) => {
      const product = products.find((p) => p.id === cfg.productId);
      const variantPrices = Array.isArray(product?.variants)
        ? product.variants.map((v) => v.priceCents).filter(Number.isInteger)
        : [];
      const minPrice = variantPrices.length
        ? Math.min(...variantPrices)
        : product?.priceCents;
      const hasMultiplePrices =
        variantPrices.length > 1 && new Set(variantPrices).size > 1;

      const priceLabel = Number.isInteger(minPrice)
        ? hasMultiplePrices
          ? `${copy.from} ${formatPrice(minPrice)}`
          : formatPrice(minPrice)
        : "";

      return {
        ...cfg,
        slug: product?.slug || "",
        priceLabel,
        titleText: cfg.title[lang],
        subtitleText: cfg.subtitle[lang],
        altText: cfg.alt[lang],
      };
    });
  }, [copy.from, lang]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);

  const elapsedRef = useRef(0);
  const lastFrameRef = useRef(null);
  const isPaused = isHovering || isHolding || isManuallyPaused;

  const goToSlide = useCallback(
    (nextIdx) => {
      const wrapped = ((nextIdx % slides.length) + slides.length) % slides.length;
      elapsedRef.current = 0;
      lastFrameRef.current = null;
      setProgress(0);
      setActiveIndex(wrapped);
    },
    [slides.length]
  );

  const goNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const goPrev = useCallback(() => {
    if (elapsedRef.current > 1200) {
      elapsedRef.current = 0;
      lastFrameRef.current = null;
      setProgress(0);
    } else {
      goToSlide(activeIndex - 1);
    }
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    if (isPaused) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const delta = now - lastFrameRef.current;
      lastFrameRef.current = now;
      elapsedRef.current += delta;

      if (elapsedRef.current >= STORY_DURATION_MS) {
        elapsedRef.current = 0;
        lastFrameRef.current = now;
        setProgress(0);
        setActiveIndex((prev) => (prev + 1) % slides.length);
      } else {
        setProgress(elapsedRef.current / STORY_DURATION_MS);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPaused, slides.length]);

  const activeSlide = slides[activeIndex];

  return (
    <div
      className="hero-media-frame group min-w-0 select-none overflow-hidden rounded-2xl border border-forest/10 bg-porcelain shadow-[0_18px_45px_rgba(23,56,44,0.09)]"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => {
        setIsHovering(false);
        setIsHolding(false);
      }}
      onPointerDown={(e) => {
        if (e.target.closest("a, button")) return;
        setIsHolding(true);
      }}
      onPointerUp={() => setIsHolding(false)}
      onPointerCancel={() => setIsHolding(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label="HerbaGallus izdelki"
    >
      {/* Unobstructed Story Photo Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream sm:aspect-[16/11] lg:aspect-[4/3]">
        {/* Cross-fading editorial slides */}
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <img
              key={slide.productId}
              src={slide.image}
              alt={slide.altText}
              width="1200"
              height="900"
              fetchPriority={idx === 0 ? "high" : "auto"}
              loading={idx === 0 ? "eager" : "lazy"}
              aria-hidden={!isActive}
              className={`absolute inset-0 h-full w-full object-cover ${slide.objectPosition} transition-all duration-700 ease-out ${
                isActive
                  ? "scale-[1.03] opacity-100"
                  : "pointer-events-none scale-100 opacity-0"
              }`}
            />
          );
        })}

        {/* Subtle top gradient scrim only for the story progress bars */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-ink/40 via-ink/12 to-transparent"
          aria-hidden="true"
        />

        {/* Instagram-Story style progress bars along top */}
        <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-1.5 px-3.5 pt-3 sm:px-4 sm:pt-3.5">
          {slides.map((slide, idx) => {
            const fillPercent =
              idx < activeIndex ? 100 : idx === activeIndex ? progress * 100 : 0;
            return (
              <button
                key={slide.productId}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goToSlide(idx);
                }}
                aria-label={`${idx + 1}/${slides.length}: ${slide.titleText}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className="group/bar relative flex h-5 flex-1 items-center focus-visible:outline-none"
              >
                <span className="block h-[3.5px] w-full overflow-hidden rounded-full bg-porcelain/45 shadow-[0_1px_4px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-all group-hover/bar:h-[4.5px]">
                  <span
                    className="block h-full rounded-full bg-gradient-to-r from-porcelain via-[#f7e7ba] to-[#e6c46a]"
                    style={{ width: `${fillPercent}%` }}
                  />
                </span>
              </button>
            );
          })}

          {/* Quiet pause/play toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsManuallyPaused((p) => !p);
            }}
            aria-label={isManuallyPaused ? copy.play : copy.pause}
            className="ml-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink/35 text-porcelain/90 backdrop-blur-sm transition-colors hover:bg-ink/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
          >
            {isManuallyPaused ? (
              <Play size={11} className="translate-x-[0.5px]" aria-hidden="true" />
            ) : (
              <Pause size={11} aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Tap zones (Left 32% = Previous, Right 68% = Next) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label={copy.prev}
          className="absolute inset-x-0 bottom-0 top-10 z-10 w-[32%] cursor-pointer focus-visible:outline-none"
        />
        <button
          type="button"
          onClick={goNext}
          aria-label={copy.next}
          className="absolute bottom-0 right-0 top-10 z-10 w-[68%] cursor-pointer focus-visible:outline-none"
        />

        {/* Quiet left/right circular arrows on desktop hover */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrev();
          }}
          aria-label={copy.prev}
          className="absolute left-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-porcelain/20 bg-forest/65 text-porcelain opacity-0 shadow-md backdrop-blur-md transition-all duration-200 hover:bg-forest group-hover:opacity-100 focus-visible:opacity-100 sm:flex"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNext();
          }}
          aria-label={copy.next}
          className="absolute right-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-porcelain/20 bg-forest/65 text-porcelain opacity-0 shadow-md backdrop-blur-md transition-all duration-200 hover:bg-forest group-hover:opacity-100 focus-visible:opacity-100 sm:flex"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Docked product info bar BELOW the image (zero overlap on mobile & desktop) */}
      <div className="flex items-center justify-between gap-3 border-t border-forest/10 bg-porcelain px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-gold sm:text-[11px]">
            {activeSlide.subtitleText}
          </p>
          <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <p className="font-display text-lg font-semibold leading-snug text-forest sm:text-xl">
              {activeSlide.titleText}
            </p>
            {activeSlide.priceLabel && (
              <span className="text-xs font-semibold text-forest/70 sm:text-sm">
                {activeSlide.priceLabel}
              </span>
            )}
          </div>
        </div>

        {onSelectProduct ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectProduct(activeSlide.productId);
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-forest px-4 py-2.5 text-xs font-semibold text-porcelain shadow-sm transition-colors hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-4.5 sm:text-[13px]"
          >
            {copy.view}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        ) : (
          <Link
            to={`/products/${activeSlide.slug}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-forest px-4 py-2.5 text-xs font-semibold text-porcelain shadow-sm transition-colors hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:px-4.5 sm:text-[13px]"
          >
            {copy.view}
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
