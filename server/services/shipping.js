import { serverConfig } from "../config/serverConfig.js";

export function calculateShipping({ country, subtotalCents }) {
  const normalizedCountry = String(country || "SI").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalizedCountry)) {
    throw new Error("Dostava v izbrano državo trenutno ni podprta.");
  }

  if (normalizedCountry !== "SI") {
    const intlStandard = serverConfig.shipping.intlStandardCents;
    if (!Number.isInteger(intlStandard) || intlStandard < 0) {
      throw new Error("Cena mednarodne dostave še ni nastavljena.");
    }
    return intlStandard;
  }

  const standard = serverConfig.shipping.siStandardCents;
  if (!Number.isInteger(standard) || standard < 0) {
    throw new Error("Cena dostave še ni nastavljena.");
  }
  const threshold = serverConfig.shipping.siFreeThresholdCents;
  if (Number.isInteger(threshold) && subtotalCents >= threshold) return 0;
  return standard;
}
