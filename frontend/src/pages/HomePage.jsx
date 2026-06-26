import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Marquee from "react-fast-marquee";
import {
  ArrowUpRight,
  ArrowRight,
  Gear,
  Factory,
  ShieldCheck,
  Globe,
  Drop,
  Wrench,
  CircleNotch,
  Lightning,
  Atom,
} from "@phosphor-icons/react";
import { fastenersApi } from "@/lib/api";
import { HOME } from "@/constants/testIds";
import SectionLabel from "@/components/SectionLabel";

const HERO_BG = "https://images.pexels.com/photos/28752153/pexels-photo-28752153.jpeg";
const FACTORY_BG = "https://images.pexels.com/photos/236709/pexels-photo-236709.jpeg";

const INDUSTRIES = [
  { name: "Automotive", icon: Gear, copy: "Engine, chassis & assembly fasteners with proven fatigue performance." },
  { name: "Defense & Aerospace", icon: ShieldCheck, copy: "High-strength, corrosion-resistant components to strict mil-spec." },
  { name: "Marine", icon: Drop, copy: "BSF / UNF / UNC threads in 316 SS, brass and bronze." },
  { name: "Construction", icon: Factory, copy: "Heavy structural bolts, anchors and rivets — built for the field." },
];

const CAPABILITIES = [
  { icon: CircleNotch, t: "Precision Turning", d: "CNC Swiss & multi-spindle production with ±0.01mm tolerance." },
  { icon: Lightning, t: "Cold Forming", d: "High-volume fastener heading from M2 up to M24." },
  { icon: Wrench, t: "Custom Specials", d: "Drawing-to-part engineering for non-standard fasteners." },
  { icon: Atom, t: "Specialty Alloys", d: "Monel · Inconel · Duplex · Titanium · Brass · Aluminum." },
];

const STATS = [
  { v: "10,000+", l: "Sq. Ft. Facility" },
  { v: "150+", l: "SKUs in Stock" },
  { v: "25+", l: "Countries Served" },
  { v: "ISO", l: "9001:2015 Certified" },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    fastenersApi.listProducts({ featured: true }).then(setFeatured).catch(() => setFeatured([]));
  }, []);

  return (
    <main data-testid={HOME.hero} className="bg-ink-0 text-white">
      {/* HERO */}
      <section className="relative min-h-[100svh] flex items-end pb-16 md:pb-24 pt-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={HERO_BG}
            alt="Precision machined metal components"
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black" />
          <div className="absolute inset-0 bg-blueprint opacity-40" />
          <div className="absolute inset-0 bg-noise opacity-50" />
        </div>

        <div className="relative container mx-auto px-4 md:px-8 w-full">
          <div className="grid grid-cols-12 gap-6 md:gap-8 items-end">
            <div className="col-span-12 lg:col-span-8 reveal">
              <div className="flex items-center gap-4 mb-6">
                <span className="line-mono-label !text-flame">[ 001 / ROHTAK · INDIA ]</span>
                <div className="h-px w-16 bg-flame" />
                <span className="line-mono-label">ISO 9001:2015</span>
              </div>
              <h1 className="font-display font-black uppercase tracking-[-0.02em] text-[14vw] sm:text-[10vw] lg:text-[8vw] leading-[0.85]">
                Fasteners
                <br />
                that <span className="text-flame">refuse</span>
                <br />
                to fail.
              </h1>
              <p className="mt-8 max-w-2xl text-white/75 text-base md:text-lg leading-relaxed">
                We engineer dowel pins, screws, bolts and custom specials for industries where
                tolerance is measured in microns and downtime is not an option.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link to="/quote" data-testid={HOME.heroQuoteBtn} className="btn-primary">
                  Request a Quote <ArrowUpRight weight="bold" size={14} />
                </Link>
                <Link to="/products" data-testid={HOME.heroExploreBtn} className="btn-ghost">
                  Explore Catalogue <ArrowRight weight="bold" size={14} />
                </Link>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-4 reveal reveal-d2">
              <div className="border-l border-white/15 pl-6 space-y-6">
                <div className="line-mono-label">[ Coordinates ]</div>
                <div className="font-mono text-xs text-white/60 leading-relaxed">
                  28.8955° N · 76.6066° E
                  <br />
                  Plot 11A, Industrial Area
                  <br />
                  Rohtak, Haryana — IN
                </div>
                <div className="h-px bg-white/10" />
                <div className="grid grid-cols-2 gap-4">
                  {STATS.map((s) => (
                    <div key={s.l} className="border border-white/10 p-4">
                      <div className="font-display font-black text-2xl">{s.v}</div>
                      <div className="line-mono-label mt-1 !text-[0.65rem]">{s.l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-0 right-0 z-10">
          <Marquee gradient={false} speed={45} pauseOnHover={false}>
            <span className="font-display font-black uppercase text-6xl md:text-8xl text-outline tracking-tighter mx-6">
              GLOBAL · FASTENERS · SOLUTION ·
            </span>
            <span className="font-display font-black uppercase text-6xl md:text-8xl text-outline-flame tracking-tighter mx-6">
              PRECISION · MANUFACTURED ·
            </span>
            <span className="font-display font-black uppercase text-6xl md:text-8xl text-outline tracking-tighter mx-6">
              EXPORT · WORLDWIDE ·
            </span>
          </Marquee>
        </div>
      </section>

      {/* ABOUT / MISSION */}
      <section className="py-24 md:py-32 relative">
        <div className="container mx-auto px-4 md:px-8">
          <SectionLabel index={2}>Mission Statement</SectionLabel>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-6xl leading-[0.95]">
                Welcome to <span className="text-flame">Global Fasteners</span>—
                your trusted partner in the fastener industry.
              </h2>
              <p className="mt-8 text-white/75 text-lg leading-relaxed">
                With a strong commitment to excellence and a relentless passion for innovation, we
                deliver fastening solutions that exceed expectations. From a single dowel pin to
                drawing-specific custom specials, we manufacture every part as if our name depends
                on it — because it does.
              </p>
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
                {STATS.map((s) => (
                  <div key={s.l} className="border-l-2 border-flame pl-4">
                    <div className="font-display font-black text-3xl">{s.v}</div>
                    <div className="line-mono-label mt-1">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="relative border border-white/10">
                <img src={FACTORY_BG} alt="Factory" className="w-full h-[420px] object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-b from-black/80 to-transparent">
                  <span className="line-mono-label">[ 10,000 SQ.FT WAREHOUSE ]</span>
                  <span className="line-mono-label">ROHTAK · IN</span>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-t from-black/90 to-transparent">
                  <div className="line-mono-label !text-flame">[ EXPORT READY ]</div>
                  <Globe size={20} className="text-flame" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES BENTO */}
      <section className="py-24 md:py-32 bg-ink-50 border-y border-white/10 relative overflow-hidden">
        <div className="absolute inset-0 bg-blueprint-fine opacity-50 pointer-events-none" />
        <div className="container mx-auto px-4 md:px-8 relative">
          <SectionLabel index={3}>Capabilities</SectionLabel>
          <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-5xl mb-12 max-w-3xl">
            Four pillars of <span className="text-flame">precision</span> manufacturing.
          </h2>
          <div className="grid grid-cols-12 gap-4 md:gap-6">
            {CAPABILITIES.map((c, i) => {
              const Icon = c.icon;
              const span = i === 0 || i === 3 ? "md:col-span-7" : "md:col-span-5";
              return (
                <div
                  key={c.t}
                  className={`col-span-12 ${span} industrial-card bg-ink-100 border border-white/10 p-8 md:p-10 min-h-[260px] flex flex-col justify-between`}
                >
                  <Icon size={40} weight="duotone" className="text-flame" />
                  <div>
                    <div className="line-mono-label mb-2">[ {String(i + 1).padStart(2, "0")} ]</div>
                    <h3 className="font-display font-bold uppercase tracking-tight text-2xl md:text-3xl">
                      {c.t}
                    </h3>
                    <p className="mt-3 text-white/65 leading-relaxed">{c.d}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="py-24 md:py-32">
        <div className="container mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
            <div>
              <SectionLabel index={4}>Featured Catalogue</SectionLabel>
              <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-5xl max-w-2xl">
                A spec sheet you can <span className="text-flame">trust</span>.
              </h2>
            </div>
            <Link to="/products" className="btn-ghost self-start md:self-end">
              View All Products <ArrowUpRight size={14} weight="bold" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-white/10 border border-white/10">
            {featured.slice(0, 6).map((p, idx) => (
              <Link
                key={p.id}
                to={`/products/${p.id}`}
                data-testid={HOME.productCard(p.id)}
                className="bg-ink-0 industrial-card p-6 md:p-8 flex flex-col gap-4 group"
              >
                <div className="aspect-[4/3] relative overflow-hidden border border-white/10">
                  <img
                    src={p.image_url}
                    alt={p.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-3 left-3 line-mono-label !text-[0.62rem] bg-black/70 px-2 py-1">
                    [ {String(idx + 1).padStart(2, "0")} / {p.category} ]
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-display font-bold text-xl md:text-2xl uppercase tracking-tight leading-tight">
                      {p.name}
                    </h3>
                    <p className="mt-2 text-white/60 text-sm line-clamp-2">{p.description}</p>
                  </div>
                  <ArrowUpRight
                    size={22}
                    weight="bold"
                    className="text-white/40 group-hover:text-flame group-hover:rotate-45 transition-all shrink-0 mt-1"
                  />
                </div>
                <div className="flex flex-wrap gap-2 mt-auto pt-3 border-t border-white/10">
                  {p.standards?.slice(0, 3).map((s) => (
                    <span key={s} className="line-mono-label !text-[0.6rem] border border-white/15 px-2 py-1">
                      {s}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRIES */}
      <section className="py-24 md:py-32 bg-ink-50 border-y border-white/10">
        <div className="container mx-auto px-4 md:px-8">
          <SectionLabel index={5}>Industries Served</SectionLabel>
          <h2 className="font-display font-black uppercase tracking-tight text-4xl md:text-5xl mb-12 max-w-3xl">
            Where <span className="text-flame">tolerance</span> is non-negotiable.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border border-white/10">
            {INDUSTRIES.map((ind, i) => {
              const Icon = ind.icon;
              return (
                <div key={ind.name} className="bg-ink-0 p-8 industrial-card flex flex-col gap-6 min-h-[280px]">
                  <div className="flex items-center justify-between">
                    <Icon size={36} weight="duotone" className="text-flame" />
                    <span className="line-mono-label">[ {String(i + 1).padStart(2, "0")} ]</span>
                  </div>
                  <div>
                    <h3 className="font-display font-bold uppercase text-xl md:text-2xl tracking-tight">
                      {ind.name}
                    </h3>
                    <p className="mt-2 text-white/60 text-sm leading-relaxed">{ind.copy}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-blueprint opacity-40 pointer-events-none" />
        <div className="container mx-auto px-4 md:px-8 relative">
          <div className="border border-white/10 bg-ink-100 p-10 md:p-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8">
              <SectionLabel index={6}>Get in Touch</SectionLabel>
              <h2 className="font-display font-black uppercase text-5xl md:text-7xl leading-[0.9] tracking-tighter">
                Send us your <span className="text-flame">drawing</span>.
                <br />
                We'll send back a quote.
              </h2>
              <p className="mt-6 max-w-xl text-white/70 leading-relaxed">
                Whether it's a stock dowel pin or a fully custom Inconel special — our engineering
                team responds within 24 hours.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-col gap-3">
              <Link to="/quote" className="btn-primary justify-center">
                Request Quote <ArrowUpRight size={14} weight="bold" />
              </Link>
              <Link to="/contact" className="btn-ghost justify-center">
                Contact Engineering <ArrowRight size={14} weight="bold" />
              </Link>
              <div className="mt-4 border-t border-white/10 pt-4">
                <div className="line-mono-label mb-2">Direct line</div>
                <a href="tel:+919306436094" className="font-mono text-flame hover:text-white transition-colors">
                  +91 93064 36094
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
