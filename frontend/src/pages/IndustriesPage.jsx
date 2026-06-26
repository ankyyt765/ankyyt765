import { Gear, ShieldCheck, Drop, Factory, Globe, Lightning, Buildings, GasPump, Train } from "@phosphor-icons/react";
import SectionLabel from "@/components/SectionLabel";
import { Link } from "react-router-dom";

const ITEMS = [
  {
    name: "Automotive",
    icon: Gear,
    img: "https://images.pexels.com/photos/28752153/pexels-photo-28752153.jpeg",
    copy:
      "Engine components, chassis assemblies and powertrain hardware. We produce high-tensile bolts and precision dowels to OEM tier-1 standards with full traceability.",
    bullets: ["Engine block & cylinder head bolts", "Transmission shoulder bolts", "Chassis dowel pins", "Tier-1 OEM PPAP support"],
  },
  {
    name: "Defense & Aerospace",
    icon: ShieldCheck,
    img: "https://images.unsplash.com/photo-1548683726-203119be6a39",
    copy:
      "Mil-spec fasteners in stainless steel, Monel and Inconel. Engineered for extreme temperature, vibration and corrosion environments.",
    bullets: ["Mil-spec compliance", "Specialty alloys (Inconel, Monel, Duplex)", "Vented & locking fasteners", "Full material certification"],
  },
  {
    name: "Marine",
    icon: Drop,
    img: "https://images.pexels.com/photos/14593018/pexels-photo-14593018.jpeg",
    copy:
      "316 SS, brass and bronze fasteners for saltwater service. BSF, UNF and UNC thread types in any length you specify.",
    bullets: ["316 / A4 stainless steel", "BSF · UNF · UNC threads", "Brass & bronze components", "Anti-corrosion finishes"],
  },
  {
    name: "Construction & Heavy Fab",
    icon: Factory,
    img: "https://images.pexels.com/photos/236709/pexels-photo-236709.jpeg",
    copy:
      "Structural bolts, anchor systems and heavy rivets. Hot-dip galvanized for outdoor exposure. Field-proven, batch-tested.",
    bullets: ["Structural bolts (Gr 8.8 / 10.9)", "Anchor bolts & rivets", "Hot-dip galvanized finishes", "Batch testing reports"],
  },
];

const ALSO = [
  { icon: Buildings, label: "Industrial Machinery" },
  { icon: GasPump, label: "Oil & Gas" },
  { icon: Train, label: "Railway" },
  { icon: Lightning, label: "Renewable Energy" },
  { icon: Globe, label: "Export Wholesalers" },
];

export default function IndustriesPage() {
  return (
    <main className="bg-ink-0 text-white pt-32 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <SectionLabel index={1}>Industries Served</SectionLabel>
        <h1 className="font-display font-black uppercase text-5xl md:text-7xl leading-[0.9] tracking-tight max-w-4xl">
          We hold up the <span className="text-flame">infrastructure</span> of modern industry.
        </h1>
        <p className="mt-6 max-w-2xl text-white/70">
          From sub-millimetre dowels to forge-grade structural bolts, our parts are deployed across
          four primary verticals — each with its own engineering language.
        </p>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-20 space-y-px">
        {ITEMS.map((it, i) => {
          const Icon = it.icon;
          const reverse = i % 2 === 1;
          return (
            <div
              key={it.name}
              className={`grid grid-cols-1 lg:grid-cols-2 gap-px border border-white/10 ${
                reverse ? "lg:[&>*:first-child]:order-2" : ""
              }`}
            >
              <div className="relative overflow-hidden bg-ink-100 min-h-[360px]">
                <img src={it.img} alt={it.name} className="absolute inset-0 w-full h-full object-cover grayscale" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="relative p-8 h-full flex flex-col justify-between">
                  <span className="line-mono-label">[ {String(i + 1).padStart(2, "0")} / VERTICAL ]</span>
                  <Icon size={48} weight="duotone" className="text-flame" />
                </div>
              </div>
              <div className="bg-ink-0 p-8 md:p-12 flex flex-col gap-6 justify-center">
                <h2 className="font-display font-black uppercase text-3xl md:text-4xl tracking-tight">{it.name}</h2>
                <p className="text-white/70 leading-relaxed">{it.copy}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {it.bullets.map((b) => (
                    <li key={b} className="text-sm text-white/80 border-l-2 border-flame pl-3 py-1">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24">
        <SectionLabel index={2}>Also serving</SectionLabel>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-white/10 border border-white/10">
          {ALSO.map(({ icon: Icon, label }) => (
            <div key={label} className="bg-ink-0 p-6 flex flex-col items-center gap-3 text-center industrial-card">
              <Icon size={28} weight="duotone" className="text-flame" />
              <div className="font-mono uppercase tracking-widest text-xs">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24">
        <div className="border border-white/10 bg-ink-100 p-10 md:p-16 text-center">
          <h2 className="font-display font-black uppercase text-3xl md:text-5xl tracking-tight">
            Don't see your <span className="text-flame">industry</span>?
          </h2>
          <p className="mt-4 text-white/70 max-w-xl mx-auto">
            We custom-engineer fasteners to your spec. Send a drawing and our team replies within
            24 hours.
          </p>
          <Link to="/quote" className="btn-primary mt-8 mx-auto">
            Talk to Engineering
          </Link>
        </div>
      </section>
    </main>
  );
}
