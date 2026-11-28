import { ArrowRight, Check, Droplets, ShieldCheck, ShoppingBag, Sparkles, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { formatPrice } from "../lib/formatters.js";
import ProductMedia from "./ProductMedia.jsx";

export default function SalmonOilSpotlight({ product }) {
  const { addItem } = useCart();
  const { t } = useLanguage();
  const [isAdded, setIsAdded] = useState(false);

  if (!product) return null;

  const available =
    product.status === "active" &&
    product.stock > 0 &&
    Number.isInteger(product.priceCents);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!available) return;
    addItem(product.id);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1500);
  };

  return (
    <div className="mt-14 border-t border-forest/10 pt-12 sm:mt-16 sm:pt-14">
      <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
            {t("Posebna linija · Ločena formula")}
          </p>
          <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.015em] text-forest sm:text-4xl">
            {t("Linija z lososovim oljem")}
          </h3>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-forest/68">
            {t("Ločena 5 % CBD formulacija na osnovi hladno stiskanega lososovega olja (namesto olivnega olja) — z naravnimi Omega-3 in Omega-6 maščobnimi kislinami.")}
          </p>
        </div>
      </div>

      <article className="group grid overflow-hidden rounded-2xl border border-gold/25 bg-porcelain shadow-[0_10px_36px_rgba(23,56,44,0.06)] transition-all duration-300 hover:border-gold/45 hover:shadow-[0_18px_48px_rgba(23,56,44,0.1)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        {/* Left: Studio Product Photo with Dog & Cat background */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream/50 lg:aspect-auto lg:min-h-[360px]">
          {product.badgeTop && (
            <div className="absolute left-4 top-4 z-10">
              <span className="inline-block rounded-md border border-forest/10 bg-porcelain/92 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-forest backdrop-blur-sm">
                {t(product.badgeTop)}
              </span>
            </div>
          )}
          {product.sizeBadge && (
            <span className="absolute bottom-3.5 right-3.5 z-10 rounded-md bg-forest/88 px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-porcelain backdrop-blur-sm">
              {product.sizeBadge}
            </span>
          )}
          <Link
            to={`/products/${product.slug}`}
            className="block h-full w-full"
            aria-label={product.name}
          >
            <ProductMedia
              product={product}
              fit="cover"
              className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </Link>
        </div>

        {/* Right: Structured Details & Add to Cart */}
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
                {t(product.categoryLabel || "CBD OLJA · LOSOSOVO OLJE")}
              </span>
              <div className="flex items-center gap-1 text-xs font-semibold text-forest/80">
                <Star size={13} className="fill-gold text-gold" aria-hidden="true" />
                <span>{product.rating || 4.9}</span>
                <span className="font-normal text-forest/45">({product.reviewCount || 64})</span>
              </div>
            </div>

            <h4 className="mt-3 font-display text-3xl font-semibold leading-tight text-forest sm:text-[34px]">
              <Link
                to={`/products/${product.slug}`}
                className="transition-colors hover:text-gold"
              >
                {t(product.name)}
              </Link>
            </h4>

            <p className="mt-4 text-sm leading-7 text-forest/72 sm:text-[15px]">
              {t(product.shortDescription)}
            </p>

            {/* Key Differentiator Pills so customers immediately notice Salmon Oil vs Olive Oil */}
            <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
              <div className="flex items-center gap-2 rounded-xl border border-forest/10 bg-cream/65 px-3.5 py-2.5">
                <Droplets size={15} className="shrink-0 text-gold" aria-hidden="true" />
                <span className="text-xs font-semibold text-forest">
                  {t("93,4 % lososovo olje")}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-forest/10 bg-cream/65 px-3.5 py-2.5">
                <Sparkles size={15} className="shrink-0 text-gold" aria-hidden="true" />
                <span className="text-xs font-semibold text-forest">
                  500 mg CBD · 5 %
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-forest/10 bg-cream/65 px-3.5 py-2.5">
                <ShieldCheck size={15} className="shrink-0 text-gold" aria-hidden="true" />
                <span className="text-xs font-semibold text-forest">
                  {t("Brez eteričnih olj")}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-forest/10 pt-6">
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-3xl font-bold text-forest">
                {formatPrice(product.priceCents, product.currency)}
              </span>
              {product.compareAtPriceCents && (
                <span className="text-sm text-forest/40 line-through">
                  {formatPrice(product.compareAtPriceCents, product.currency)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/products/${product.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-forest/18 bg-white px-4 text-xs font-semibold uppercase tracking-[0.1em] text-forest transition-colors hover:border-forest/40 hover:bg-cream/60"
              >
                <span>{t("Podrobnosti")}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
              <button
                type="button"
                disabled={!available}
                onClick={handleAdd}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 text-xs font-semibold uppercase tracking-[0.12em] transition-all ${
                  isAdded
                    ? "bg-emerald-700 text-white"
                    : "bg-forest text-porcelain shadow-[0_8px_22px_rgba(23,56,44,0.16)] hover:-translate-y-0.5 hover:bg-ink"
                }`}
              >
                {isAdded ? (
                  <>
                    <Check size={15} aria-hidden="true" />
                    <span>{t("DODANO")}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={15} aria-hidden="true" />
                    <span>{t("V KOŠARICO")}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
