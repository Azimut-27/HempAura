import ProductCard from "../components/ProductCard.jsx";
import SalmonOilSpotlight from "../components/SalmonOilSpotlight.jsx";
import Seo from "../components/Seo.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { activeProducts } from "../data/products.js";

export default function ProductsPage() {
  const { t } = useLanguage();
  const coreProducts = activeProducts.filter((product) => product.collection !== "salmon");
  const salmonProduct = activeProducts.find((product) => product.collection === "salmon");

  return (
    <>
      <Seo
        title="Izdelki"
        description="Oglej si HerbaGallus konopljine izdelke in preveri razpoložljivost, sestavo ter dokumentacijo."
        path="/products"
      />
      <section className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
            {t("Katalog")}
          </p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-forest sm:text-6xl">
            {t("HerbaGallus izdelki")}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-forest/70">
            {t("Izbrani izdelki HerbaGallus z jasno navedenimi sestavinami, količinami učinkovin, opozorili, cenami in razpoložljivostjo.")}
          </p>
          {coreProducts.length ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {coreProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-12 rounded-2xl border border-forest/10 bg-white p-8 text-forest">
              {t("Trenutno ni objavljenih izdelkov.")}
            </div>
          )}

          <SalmonOilSpotlight product={salmonProduct} />
        </div>
      </section>
    </>
  );
}
