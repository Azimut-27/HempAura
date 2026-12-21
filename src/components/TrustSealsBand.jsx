import { Leaf, ShieldCheck, Truck, Wallet } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext.jsx";

const SEALS = [
  {
    id: "slovenian-origin",
    arcTop: "100 % DOMAČE",
    arcBottom: "GOJENO NA PROSTEM",
    title: "100 % Slovensko",
    description: "Od pridelave pod soncem do izdelka v Sloveniji.",
    icon: Leaf,
    to: "/quality",
  },
  {
    id: "lab-tested",
    arcTop: "LAB. TESTIRANO",
    arcBottom: "PREVERJENA ČISTOST",
    title: "Laboratorijske analize",
    description: "Neodvisno preverjeni kanabinoidi · THC pod zakonsko mejo.",
    icon: ShieldCheck,
    to: "/lab-reports",
  },
  {
    id: "fast-delivery",
    arcTop: "HITRA DOSTAVA",
    arcBottom: "GLS SLOVENIJA & EU",
    title: "Brezplačna dostava",
    description: "GLS 1–2 dni · nad 50 € brezplačno (EU 5,50 €).",
    icon: Truck,
    to: "/shipping-and-returns",
  },
  {
    id: "safe-purchase",
    arcTop: "VAREN NAKUP",
    arcBottom: "BREZ TVEGANJA",
    title: "Varen nakup",
    description: "Plačilo po povzetju (GLS) ali UPN · 14 dni za vračilo.",
    icon: Wallet,
    to: "/shipping-and-returns",
  },
];

function SealEmblem({ id, arcTop, arcBottom, Icon }) {
  const topPathId = `seal-top-${id}`;
  const bottomPathId = `seal-bottom-${id}`;

  return (
    <div className="relative mx-auto flex size-[108px] items-center justify-center sm:size-[116px]">
      <svg
        viewBox="0 0 120 120"
        className="size-full overflow-visible transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <path id={topPathId} d="M 16,60 A 44,44 0 1,1 104,60" fill="none" />
          <path id={bottomPathId} d="M 12,62 A 48,48 0 0,0 108,62" fill="none" />
        </defs>

        {/* Outer hairline dashed ring */}
        <circle
          cx="60"
          cy="60"
          r="56"
          fill="rgba(255, 250, 241, 0.03)"
          stroke="rgba(212, 175, 55, 0.34)"
          strokeWidth="1"
          strokeDasharray="2.5 3"
        />

        {/* Inner crisp metallic gold ring */}
        <circle
          cx="60"
          cy="60"
          r="33"
          fill="rgba(212, 175, 55, 0.08)"
          stroke="rgba(240, 221, 168, 0.62)"
          strokeWidth="1.2"
        />

        {/* Small gold flanking stars/dots */}
        <circle cx="15" cy="60" r="1.8" fill="#d4af37" />
        <circle cx="105" cy="60" r="1.8" fill="#d4af37" />

        {/* Curved top seal text */}
        <text
          fill="#f0dda8"
          fontSize="7.4"
          fontWeight="800"
          letterSpacing="1.35"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          <textPath href={`#${topPathId}`} startOffset="50%" textAnchor="middle">
            {arcTop}
          </textPath>
        </text>

        {/* Curved bottom seal text */}
        <text
          fill="rgba(240, 221, 168, 0.78)"
          fontSize="6.4"
          fontWeight="700"
          letterSpacing="1.05"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          <textPath href={`#${bottomPathId}`} startOffset="50%" textAnchor="middle">
            {arcBottom}
          </textPath>
        </text>
      </svg>

      {/* Center icon */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <Icon
          size={28}
          strokeWidth={1.65}
          className="text-[#f3e1ac] transition-transform duration-300 group-hover:scale-110"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default function TrustSealsBand() {
  const { t } = useLanguage();

  return (
    <section
      className="relative overflow-hidden border-y border-gold/30 bg-gradient-to-b from-[#17382c] via-[#133025] to-[#0e241c] py-12 text-porcelain sm:py-16"
      aria-label={t("Certifikati in garancije kakovosti HerbaGallus")}
    >
      {/* Subtle warm radial gold aura */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 0%, rgba(212, 175, 55, 0.16), transparent 72%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-y-8 sm:gap-y-10 lg:grid-cols-4 lg:divide-x lg:divide-gold/15">
          {SEALS.map((seal) => {
            const Icon = seal.icon;
            return (
              <Link
                key={seal.id}
                to={seal.to}
                className="group flex flex-col items-center px-3 text-center transition-opacity hover:opacity-100 sm:px-6"
              >
                <SealEmblem
                  id={seal.id}
                  arcTop={t(seal.arcTop)}
                  arcBottom={t(seal.arcBottom)}
                  Icon={Icon}
                />
                <h3 className="mt-4 font-display text-lg font-semibold tracking-[-0.01em] text-[#fffaf1] transition-colors group-hover:text-[#f3e1ac] sm:text-xl">
                  {t(seal.title)}
                </h3>
                <p className="mt-1.5 max-w-[215px] text-xs leading-relaxed text-porcelain/72 sm:text-[13px]">
                  {t(seal.description)}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
