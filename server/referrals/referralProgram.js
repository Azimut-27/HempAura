const REFERRAL_CODE_PATTERN = /^[A-Z0-9][A-Z0-9_-]{2,31}$/;

export function normalizeReferralCode(value) {
  if (typeof value !== "string") return "";
  const normalized = value
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase();
  return REFERRAL_CODE_PATTERN.test(normalized) ? normalized : "";
}

export function calculateCommissionCents({
  subtotalCents,
  discountCents,
  commissionRateBps,
}) {
  const qualifyingCents = Math.max(
    0,
    Number(subtotalCents || 0) - Number(discountCents || 0)
  );
  const safeRate = Math.min(10_000, Math.max(0, Number(commissionRateBps || 0)));
  return Math.round((qualifyingCents * safeRate) / 10_000);
}

export function calculateReferralDiscountCents(subtotalCents, discountPercent) {
  const subtotal = Math.max(0, Number(subtotalCents || 0));
  const percent = Math.min(100, Math.max(0, Number(discountPercent || 0)));
  return Math.round((subtotal * percent) / 100);
}

function promotionCodeFromDiscountEntry(entry) {
  const discount = entry?.discount || entry;
  const candidates = [
    discount?.promotion_code,
    discount?.promotionCode,
    discount?.source?.promotion_code,
    discount?.source?.promotionCode,
  ];
  return candidates.find(Boolean) || null;
}

export function extractPromotionCodeReference(session) {
  if (session?._hempAuraPromotionCode?.id) {
    return {
      id: session._hempAuraPromotionCode.id,
      code: normalizeReferralCode(session._hempAuraPromotionCode.code || ""),
    };
  }

  const entries = [
    ...(Array.isArray(session?.total_details?.breakdown?.discounts)
      ? session.total_details.breakdown.discounts
      : []),
    ...(Array.isArray(session?.discounts) ? session.discounts : []),
  ];

  for (const entry of entries) {
    const promotionCode = promotionCodeFromDiscountEntry(entry);
    if (!promotionCode) continue;
    if (typeof promotionCode === "string") {
      return { id: promotionCode, code: "" };
    }
    if (promotionCode.id) {
      return {
        id: promotionCode.id,
        code: normalizeReferralCode(promotionCode.code || ""),
      };
    }
  }

  return { id: "", code: "" };
}

export const PROMOTIONAL_DISCOUNT_CODES = {
  // -10% popust (unboxing & osnovni ambasadorji)
  HVALA10: { percent: 10, description: "10% popust zahvale" },
  AMBASADOR10: { percent: 10, description: "10% ambasadorski popust" },
  POPUST10: { percent: 10, description: "10% popust na celoten nakup" },
  HERBA10: { percent: 10, description: "10% HerbaGallus popust" },

  // -15% popust (stalne stranke, letaki & unboxing koda)
  HVALA15: { percent: 15, description: "15% popust zahvale za naslednji nakup" },
  DOMA15: { percent: 15, description: "15% popust soseske z letaka" },
  LETAK15: { percent: 15, description: "15% popust z letaka" },
  LJUBLJANA15: { percent: 15, description: "15% popust za Ljubljano" },
  AMBASADOR15: { percent: 15, description: "15% ambasadorski popust" },
  POPUST15: { percent: 15, description: "15% popust na celoten nakup" },
  HERBA15: { percent: 15, description: "15% HerbaGallus popust" },

  // -20% popust (zgodnje ptice & partnerji)
  START20: { percent: 20, description: "20% popust ob prvem nakupu" },
  AMBASADOR20: { percent: 20, description: "20% partnerski popust" },
  POPUST20: { percent: 20, description: "20% popust na celoten nakup" },
  HERBA20: { percent: 20, description: "20% HerbaGallus popust" },
  SKRK: { percent: 20, description: "20% popust za člane Sindikata Krka (SKRK)" },
  SKRKA: { percent: 20, description: "20% popust na celoten nakup (SKRKA)" },
  SKNG: { percent: 20, description: "20% popust na celoten nakup (SKNG)" },
  WALDORF: { percent: 20, description: "20% partnerski popust (WALDORF)" },
  DUSTJ: { percent: 20, description: "20% partnerski popust (DUŠTJ)" },

  // -25% božični popust (velja do konca leta 2026)
  BOZIC25: {
    percent: 25,
    description: "25% božični popust (velja do 31. 12. 2026)",
    expiresAt: "2026-12-31T23:59:59+01:00",
  },

  // -30% popust
  HERBA30: { percent: 30, description: "30% promocijski popust" },
  POPUST30: { percent: 30, description: "30% popust na celoten nakup" },
  PROMO30: { percent: 30, description: "30% promo koda" },
  HG30: { percent: 30, description: "30% HerbaGallus popust" },

  // -50% popust
  HERBA50: { percent: 50, description: "50% promocijski popust" },
  POPUST50: { percent: 50, description: "50% popust na celoten nakup" },
  PROMO50: { percent: 50, description: "50% promo koda" },
  HG50: { percent: 50, description: "50% HerbaGallus popust" },
  VIP50: { percent: 50, description: "50% VIP popust" },

  // -90% popust
  HERBA90: { percent: 90, description: "90% promocijski popust" },
  POPUST90: { percent: 90, description: "90% popust na celoten nakup" },
  PROMO90: { percent: 90, description: "90% promo koda" },
  HG90: { percent: 90, description: "90% HerbaGallus popust" },
  VIP90: { percent: 90, description: "90% VIP popust" },
};

export function getBuiltInDiscountCode(code) {
  const normalized = normalizeReferralCode(code);
  if (!normalized) return null;
  const match = PROMOTIONAL_DISCOUNT_CODES[normalized];
  if (!match) return null;
  if (match.expiresAt && Date.now() > Date.parse(match.expiresAt)) {
    return null;
  }

  return {
    id: `promo-static-${normalized.toLowerCase()}`,
    public_code: normalized,
    stripe_promotion_code_id: null,
    customer_discount_percent: match.percent,
    commission_rate_bps: 0,
    description: match.description,
  };
}
