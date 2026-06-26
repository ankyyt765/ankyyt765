import { CircleNotch, Lightning, Wrench, Atom, Hammer, Drop } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import SectionLabel from "@/components/SectionLabel";

const PROCESSES = [
  { icon: CircleNotch, t: "Precision Turning", d: "CNC Swiss-type and multi-spindle lathes. Tolerance to ±0.01 mm." },
  { icon: Hammer, t: "Forging", d: "Hot & warm forging for structural-grade hardware." },
  { icon: Lightning, t: "Cold Forming", d: "High-volume header production from M2 through M24." },
  { icon: Wrench, t: "Threading & Machining", d: "Rolled, cut, and ground threads to ISO / DIN / ASME standards." },
];

const FINISHES = [
  "Phosphating",
  "Black Zinc Oxide",
  "Zinc Plating",
  "Electroless Nickel",
  "Nickel-Chrome",
  "Passivation",
  "Dacro Coating",
  "Hot-Dip Galvanized",
  "Loctite / Patch-on-Threads",
];

const MATERIALS = [
  { n: "Carbon Steel", g: "C1018 · C1045 · C1144" },
  { n: "Stainless Steel", g: "A2 (304) · A4 (316) · 17-4 PH" },
  { n: "Alloy Steel", g: "Gr. 8.8 · 10.9 · 12.9" },
  { n: "Brass", g: "IS-319 · CZ-121" },
  { n: "Aluminum", g: "6061-T6 · 7075-T6" },
  { n: "Monel", g: "400 · K-500" },
  { n: "Inconel", g: "600 · 625 · 718" },
  { n: "Duplex", g: "2205 · Super Duplex" },
];

const STANDARDS = ["ISO", "DIN", "ASME", "ASTM", "SAE", "IS"];

export default function CapabilitiesPage() {
  return (
    <main className="bg-ink-0 text-white pt-32 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <SectionLabel index={1}>Manufacturing Capabilities</SectionLabel>
        <h1 className="font-display font-black uppercase text-5xl md:text-7xl leading-[0.9] tracking-tight max-w-4xl">
          Every part starts as <span className="text-flame">raw bar</span>. Ends as a guarantee.
        </h1>
        <p className="mt-6 max-w-2xl text-white/70">
          Our 10,000+ sq. ft. facility in Rohtak runs an integrated value chain — from raw material
          to surface-finished, packaged-and-shipped components.
        </p>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-20">
        <SectionLabel index={2}>Processes</SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border border-white/10">
          {PROCESSES.map((p, i) => {
            const Icon = p.icon;
            return (
              <div key={p.t} className="bg-ink-0 p-8 industrial-card flex flex-col gap-5 min-h-[260px]">
                <Icon size={36} weight="duotone" className="text-flame" />
                <div>
                  <span className="line-mono-label">[ {String(i + 1).padStart(2, "0")} ]</span>
                  <h3 className="font-display font-bold text-2xl uppercase tracking-tight mt-1">{p.t}</h3>
                  <p className="mt-3 text-white/65 text-sm leading-relaxed">{p.d}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24 grid grid-cols-1 lg:grid-cols-12 gap-px">
        <div className="lg:col-span-7 bg-ink-100 border border-white/10 p-8 md:p-12">
          <SectionLabel index={3}>Materials</SectionLabel>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-white/10">
            {MATERIALS.map((m) => (
              <div key={m.n} className="bg-ink-100 p-5">
                <div className="font-display font-bold text-lg uppercase">{m.n}</div>
                <div className="line-mono-label mt-1">{m.g}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-5 bg-ink-100 border border-white/10 p-8 md:p-12">
          <SectionLabel index={4}>Surface Finishes</SectionLabel>
          <ul className="space-y-2">
            {FINISHES.map((f) => (
              <li key={f} className="flex items-center gap-3 border-l-2 border-flame pl-3 py-1.5 text-white/85">
                <Drop size={16} weight="duotone" className="text-flame" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24">
        <SectionLabel index={5}>Quality Standards</SectionLabel>
        <div className="border border-white/10 bg-ink-100 p-10 md:p-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display font-black uppercase text-3xl md:text-5xl tracking-tight">
                ISO 9001:2015 <span className="text-flame">Certified</span>.
                <br /> Tested. Traceable. Trusted.
              </h2>
              <p className="mt-6 text-white/70 leading-relaxed max-w-xl">
                We comply with the international fastener standards your engineers already specify —
                with material test reports, dimensional inspection, and full lot traceability
                included on every export shipment.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap gap-3 justify-start lg:justify-end">
              {STANDARDS.map((s) => (
                <div
                  key={s}
                  className="font-display font-black text-3xl md:text-4xl border border-white/15 px-5 py-3 hover:border-flame hover:text-flame transition-colors"
                >
                  {s}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24 text-center">
        <h2 className="font-display font-black uppercase text-3xl md:text-5xl tracking-tight">
          Have a <span className="text-flame">special part</span>?
        </h2>
        <p className="text-white/70 mt-3 max-w-xl mx-auto">Send your drawing — we'll quote it.</p>
        <Link to="/quote" className="btn-primary mt-6 mx-auto">
          Request Custom Quote
        </Link>
      </section>
    </main>
  );
}
