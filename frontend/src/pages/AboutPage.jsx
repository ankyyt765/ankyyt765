import { Link } from "react-router-dom";
import { CheckCircle, ArrowUpRight, Globe, ShieldCheck, Lightning, Handshake } from "@phosphor-icons/react";
import SectionLabel from "@/components/SectionLabel";

const VALUES = [
  { icon: ShieldCheck, t: "Quality First", d: "Every batch is dimensionally inspected and certified before despatch." },
  { icon: Lightning, t: "Innovation", d: "We invest in CNC, cold-forming and surface-treatment technology." },
  { icon: Handshake, t: "Partnership", d: "Long-term relationships with clients, suppliers and employees alike." },
  { icon: Globe, t: "Export Ready", d: "Documentation, packaging and logistics built for global trade." },
];

const TIMELINE = [
  { y: "2019", t: "Founded", d: "Global Fasteners Solution incorporated in Rohtak, Haryana. GST registered." },
  { y: "2021", t: "ISO 9001:2015", d: "Quality management system certified to international standards." },
  { y: "2023", t: "Export Expansion", d: "Shipping to 20+ countries across automotive, marine and defense sectors." },
  { y: "2025", t: "10,000+ sq.ft", d: "Expanded facility for specialty alloys and high-volume cold forming." },
];

export default function AboutPage() {
  return (
    <main className="bg-ink-0 text-white pt-32 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <SectionLabel index={1}>About Global Fasteners Solution</SectionLabel>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <div className="lg:col-span-8">
            <h1 className="font-display font-black uppercase text-5xl md:text-7xl leading-[0.9] tracking-tight">
              Built on tolerance.
              <br />
              <span className="text-flame">Tested by industry.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-white/70 leading-relaxed">
              At Global Fasteners Solution, we believe in building long-lasting relationships with
              our clients, suppliers and employees. Our team works tirelessly to ensure that every
              product that leaves our facility meets the highest standards of quality, reliability
              and performance.
            </p>
          </div>
          <div className="lg:col-span-4 border border-white/10 p-6 bg-ink-100">
            <div className="line-mono-label mb-3">At a glance</div>
            <ul className="space-y-2 text-sm">
              {[
                "Established 2019",
                "ISO 9001:2015 Certified",
                "10,000+ sq.ft. facility",
                "25+ countries served",
                "150+ active SKUs",
              ].map((l) => (
                <li key={l} className="flex items-center gap-2 text-white/85">
                  <CheckCircle size={16} weight="duotone" className="text-flame" /> {l}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24">
        <SectionLabel index={2}>Values</SectionLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 border border-white/10">
          {VALUES.map((v, i) => {
            const Icon = v.icon;
            return (
              <div key={v.t} className="bg-ink-0 p-8 industrial-card flex flex-col gap-5 min-h-[240px]">
                <Icon size={32} weight="duotone" className="text-flame" />
                <div>
                  <span className="line-mono-label">[ {String(i + 1).padStart(2, "0")} ]</span>
                  <h3 className="font-display font-bold text-xl uppercase tracking-tight mt-1">{v.t}</h3>
                  <p className="mt-2 text-white/65 text-sm leading-relaxed">{v.d}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24">
        <SectionLabel index={3}>Timeline</SectionLabel>
        <div className="border border-white/10 bg-ink-100">
          {TIMELINE.map((t, i) => (
            <div
              key={t.y}
              className={`grid grid-cols-12 gap-4 p-6 md:p-10 ${
                i !== TIMELINE.length - 1 ? "border-b border-white/10" : ""
              } industrial-card`}
            >
              <div className="col-span-12 md:col-span-3 font-display font-black text-4xl md:text-5xl text-flame">
                {t.y}
              </div>
              <div className="col-span-12 md:col-span-3 line-mono-label self-center">[ MILESTONE ]</div>
              <div className="col-span-12 md:col-span-6">
                <h3 className="font-display font-bold uppercase text-2xl tracking-tight">{t.t}</h3>
                <p className="text-white/65 mt-1">{t.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-24">
        <div className="border border-white/10 bg-ink-100 p-10 md:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <h2 className="font-display font-black uppercase text-3xl md:text-5xl tracking-tight">
              Let's <span className="text-flame">partner</span>.
            </h2>
            <p className="mt-4 text-white/70 max-w-xl">
              Looking for a reliable manufacturing partner for fasteners or custom-engineered parts?
              We'd love to talk.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <Link to="/contact" className="btn-primary justify-center">
              Contact Us <ArrowUpRight size={14} weight="bold" />
            </Link>
            <Link to="/products" className="btn-ghost justify-center">
              See Catalogue
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
