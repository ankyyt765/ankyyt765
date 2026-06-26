import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MagnifyingGlass, X } from "@phosphor-icons/react";
import { fastenersApi } from "@/lib/api";
import { PRODUCTS } from "@/constants/testIds";
import SectionLabel from "@/components/SectionLabel";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fastenersApi
      .listProducts()
      .then(setProducts)
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(products.map((p) => p.category));
    return ["All", ...Array.from(set).sort()];
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const q = search.trim().toLowerCase();
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [products, category, search]);

  return (
    <main className="bg-ink-0 text-white pt-32 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <SectionLabel index={1}>Product Catalogue</SectionLabel>
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div>
            <h1 className="font-display font-black uppercase tracking-tight text-5xl md:text-7xl leading-[0.9]">
              The full <span className="text-flame">spec sheet</span>.
            </h1>
            <p className="mt-4 max-w-xl text-white/70">
              Browse our standard line. Need something off-catalogue?
              <Link to="/quote" className="text-flame hover:underline ml-1">
                Send a drawing.
              </Link>
            </p>
          </div>
          <div className="line-mono-label !text-flame">
            [ {filtered.length} / {products.length} ITEMS ]
          </div>
        </div>

        {/* Controls */}
        <div className="border border-white/10 bg-ink-100 p-4 md:p-6 mb-10 flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            <input
              data-testid={PRODUCTS.search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, SKU, description…"
              className="w-full bg-ink-0 border border-white/10 pl-10 pr-10 py-3 text-sm font-mono focus:outline-none focus:border-flame transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                aria-label="Clear"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                data-testid={c === "All" ? PRODUCTS.categorySelect : `products-cat-${c.toLowerCase()}`}
                onClick={() => setCategory(c)}
                className={`px-4 py-2 text-[0.72rem] uppercase tracking-widest font-mono border transition-colors ${
                  category === c
                    ? "bg-flame border-flame text-black"
                    : "border-white/15 text-white/70 hover:border-flame hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
            {(search || category !== "All") && (
              <button
                data-testid={PRODUCTS.resetBtn}
                onClick={() => {
                  setSearch("");
                  setCategory("All");
                }}
                className="px-4 py-2 text-[0.72rem] uppercase tracking-widest font-mono border border-white/15 text-white/50 hover:text-white"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="text-center py-24 text-white/50 font-mono uppercase tracking-widest text-sm">
            Loading catalogue…
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-white/10 p-16 text-center">
            <div className="font-display text-3xl uppercase">No matches</div>
            <p className="text-white/50 mt-2">Try a different search term or category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
            {filtered.map((p, idx) => (
              <Link
                key={p.id}
                to={`/products/${p.id}`}
                data-testid={PRODUCTS.card(p.id)}
                className="bg-ink-0 industrial-card p-6 flex flex-col gap-4 group"
              >
                <div className="aspect-[4/3] relative overflow-hidden border border-white/10">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 line-mono-label !text-[0.62rem] bg-black/70 px-2 py-1">
                    [ {String(idx + 1).padStart(3, "0")} ]
                  </div>
                  <div className="absolute top-3 right-3 line-mono-label !text-[0.62rem] bg-flame text-black px-2 py-1">
                    {p.category}
                  </div>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display font-bold text-xl uppercase leading-tight tracking-tight">
                    {p.name}
                  </h3>
                  <ArrowUpRight
                    size={20}
                    weight="bold"
                    className="text-white/40 group-hover:text-flame group-hover:rotate-45 transition-all shrink-0 mt-1"
                  />
                </div>
                <p className="text-white/60 text-sm line-clamp-2">{p.description}</p>
                <div className="flex flex-wrap gap-1.5 mt-auto pt-3 border-t border-white/10">
                  {(p.materials || []).slice(0, 3).map((m) => (
                    <span key={m} className="line-mono-label !text-[0.6rem] border border-white/15 px-2 py-1">
                      {m}
                    </span>
                  ))}
                </div>
                <div
                  data-testid={PRODUCTS.viewBtn(p.id)}
                  className="line-mono-label !text-flame mt-1"
                >
                  View Specs →
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
