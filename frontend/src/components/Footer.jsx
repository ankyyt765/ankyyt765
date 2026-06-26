import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Phone, EnvelopeSimple } from "@phosphor-icons/react";

export default function Footer() {
  return (
    <footer className="bg-ink-0 border-t border-white/10 mt-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-blueprint-fine opacity-40 pointer-events-none" />
      <div className="relative">
        <div className="overflow-hidden border-b border-white/10 py-8">
          <div className="marquee-track gap-12 whitespace-nowrap">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="font-display font-black uppercase text-5xl md:text-7xl text-outline tracking-tighter"
              >
                Global Fasteners Solution · Precision Engineered ·
              </span>
            ))}
          </div>
        </div>

        <div className="container mx-auto px-4 md:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <div className="line-mono-label mb-4">[ ISO 9001:2015 Certified · Est. 2019 ]</div>
            <h3 className="font-display font-black text-3xl md:text-4xl uppercase tracking-tight leading-[0.95]">
              Engineered to <span className="text-flame">hold</span> the world together.
            </h3>
            <p className="mt-6 text-white/70 max-w-md leading-relaxed">
              From dowel pins to custom specials — Global Fasteners Solution manufactures
              high-tolerance components for automotive, defense, marine and construction industries
              worldwide.
            </p>
            <Link to="/quote" className="btn-primary mt-8">
              Start a Quote <ArrowUpRight weight="bold" size={14} />
            </Link>
          </div>

          <div>
            <div className="line-mono-label mb-4">Navigate</div>
            <ul className="space-y-3">
              {[
                ["Home", "/"],
                ["Products", "/products"],
                ["Industries", "/industries"],
                ["Capabilities", "/capabilities"],
                ["About", "/about"],
                ["Contact", "/contact"],
              ].map(([l, h]) => (
                <li key={h}>
                  <Link to={h} className="text-white/70 hover:text-flame transition-colors">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="line-mono-label mb-4">Reach</div>
            <ul className="space-y-4 text-white/70 text-sm">
              <li className="flex gap-3">
                <MapPin size={18} className="mt-1 text-flame shrink-0" />
                <span>Plot No 11A, Industrial Area, Hisar Road, Rohtak — 124001, Haryana, India</span>
              </li>
              <li>
                <a
                  href="mailto:EXPORT@GLOBALFASTENERSSOLUTION.COM"
                  className="flex gap-3 hover:text-flame transition-colors"
                >
                  <EnvelopeSimple size={18} className="text-flame shrink-0" />
                  <span className="break-all">EXPORT@GLOBALFASTENERSSOLUTION.COM</span>
                </a>
              </li>
              <li>
                <a href="tel:+919306436094" className="flex gap-3 hover:text-flame transition-colors">
                  <Phone size={18} className="text-flame shrink-0" />
                  <span>+91 93064 36094</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="container mx-auto px-4 md:px-8 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="line-mono-label">© {new Date().getFullYear()} Global Fasteners Solution — All Rights Reserved</div>
            <div className="line-mono-label">GST: REG since Mar 2019 · ISO 9001:2015</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
