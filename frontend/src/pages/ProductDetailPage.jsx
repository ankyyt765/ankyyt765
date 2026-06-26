import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, ArrowLeft, CheckCircle } from "@phosphor-icons/react";
import { fastenersApi } from "@/lib/api";
import { PRODUCT_DETAIL } from "@/constants/testIds";
import SectionLabel from "@/components/SectionLabel";

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fastenersApi.getProduct(id).then(setProduct).catch((e) => setError(e?.response?.data?.detail || "Not found"));
  }, [id]);

  if (error) {
    return (
      <main className="bg-ink-0 text-white pt-32 pb-24 container mx-auto px-4 md:px-8">
        <p className="font-mono text-flame">{error}</p>
        <Link to="/products" className="btn-ghost mt-6">
          <ArrowLeft size={14} /> Back to Catalogue
        </Link>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="bg-ink-0 text-white pt-32 pb-24 container mx-auto px-4 md:px-8">
        <div className="line-mono-label">Loading specification…</div>
      </main>
    );
  }

  return (
    <main data-testid={PRODUCT_DETAIL.page} className="bg-ink-0 text-white pt-28 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <Link to="/products" className="line-mono-label inline-flex items-center gap-2 hover:text-flame">
          <ArrowLeft size={14} /> Catalogue
        </Link>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8">
          <div className="lg:col-span-7">
            <div className="relative border border-white/10 overflow-hidden">
              <img src={product.image_url} alt={product.name} className="w-full h-[60vh] object-cover" />
              <div className="absolute top-4 left-4 line-mono-label bg-black/70 px-2 py-1">
                [ SKU · {product.sku || "—"} ]
              </div>
              <div className="absolute top-4 right-4 line-mono-label bg-flame text-black px-2 py-1">
                {product.category}
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-8">
            <SectionLabel index={1}>Specification</SectionLabel>
            <h1
              data-testid={PRODUCT_DETAIL.title}
              className="font-display font-black uppercase text-4xl md:text-5xl tracking-tight leading-[0.95]"
            >
              {product.name}
            </h1>
            <p className="text-white/70 leading-relaxed">{product.description}</p>
            <div className="space-y-6">
              {product.materials?.length > 0 && (
                <SpecBlock label="Materials" items={product.materials} />
              )}
              {product.finishes?.length > 0 && (
                <SpecBlock label="Surface Finishes" items={product.finishes} />
              )}
              {product.standards?.length > 0 && (
                <SpecBlock label="Standards" items={product.standards} />
              )}
            </div>

            <Link to="/quote" data-testid={PRODUCT_DETAIL.quoteBtn} className="btn-primary mt-2">
              Request Quote for {product.name} <ArrowUpRight size={14} weight="bold" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function SpecBlock({ label, items }) {
  return (
    <div className="border border-white/10 p-5">
      <div className="line-mono-label mb-3">{label}</div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map((it) => (
          <li key={it} className="flex items-center gap-2 text-sm text-white/85">
            <CheckCircle size={16} weight="duotone" className="text-flame shrink-0" />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
