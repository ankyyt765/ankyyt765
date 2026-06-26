import { MapPin, EnvelopeSimple, Phone, FacebookLogo, TwitterLogo, InstagramLogo, LinkedinLogo, Clock } from "@phosphor-icons/react";
import { Link } from "react-router-dom";
import SectionLabel from "@/components/SectionLabel";
import { CONTACT } from "@/constants/testIds";

export default function ContactPage() {
  return (
    <main data-testid={CONTACT.page} className="bg-ink-0 text-white pt-32 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <SectionLabel index={1}>Contact</SectionLabel>
        <h1 className="font-display font-black uppercase text-5xl md:text-7xl leading-[0.9] tracking-tight">
          Talk to <span className="text-flame">engineering</span>.
        </h1>
        <p className="mt-6 max-w-xl text-white/70">
          We respond to every inquiry within 24 working hours. Send a drawing, a part number, or
          just a question — we'll reply.
        </p>
      </section>

      <section className="container mx-auto px-4 md:px-8 mt-16 grid grid-cols-1 lg:grid-cols-12 gap-px border border-white/10">
        <div className="lg:col-span-7 p-8 md:p-12 bg-ink-100">
          <SectionLabel index={2}>Headquarters</SectionLabel>
          <div className="space-y-6">
            <div className="flex gap-4">
              <MapPin size={24} className="text-flame shrink-0 mt-1" weight="duotone" />
              <div>
                <div className="line-mono-label">Address</div>
                <p className="mt-1 text-white/85">
                  Plot No 11A, Industrial Area,
                  <br />
                  Hisar Road, Rohtak — 124001
                  <br />
                  Haryana, India
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <EnvelopeSimple size={24} className="text-flame shrink-0 mt-1" weight="duotone" />
              <div>
                <div className="line-mono-label">Email — Export & Sales</div>
                <a
                  href="mailto:EXPORT@GLOBALFASTENERSSOLUTION.COM"
                  data-testid={CONTACT.emailLink}
                  className="mt-1 block text-white/85 hover:text-flame transition-colors break-all"
                >
                  EXPORT@GLOBALFASTENERSSOLUTION.COM
                </a>
              </div>
            </div>

            <div className="flex gap-4">
              <Phone size={24} className="text-flame shrink-0 mt-1" weight="duotone" />
              <div>
                <div className="line-mono-label">Phone</div>
                <a
                  href="tel:+919306436094"
                  data-testid={CONTACT.phoneLink}
                  className="mt-1 block text-white/85 hover:text-flame transition-colors"
                >
                  +91 93064 36094
                </a>
              </div>
            </div>

            <div className="flex gap-4">
              <Clock size={24} className="text-flame shrink-0 mt-1" weight="duotone" />
              <div>
                <div className="line-mono-label">Operating Hours</div>
                <p className="mt-1 text-white/85">Mon — Sat · 09:00 to 19:00 IST</p>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-white/10">
            <div className="line-mono-label mb-3">Follow</div>
            <div className="flex gap-3">
              {[
                { i: FacebookLogo, l: "Facebook" },
                { i: TwitterLogo, l: "X" },
                { i: InstagramLogo, l: "Instagram" },
                { i: LinkedinLogo, l: "LinkedIn" },
              ].map(({ i: Icon, l }) => (
                <a
                  key={l}
                  href="#"
                  aria-label={l}
                  className="w-10 h-10 border border-white/15 flex items-center justify-center hover:border-flame hover:text-flame transition-colors"
                >
                  <Icon size={16} weight="bold" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-ink-0 p-8 md:p-12 flex flex-col justify-between gap-8">
          <div>
            <SectionLabel index={3}>Quick Quote</SectionLabel>
            <h3 className="font-display font-bold uppercase text-3xl tracking-tight">
              Skip the small talk.
            </h3>
            <p className="mt-3 text-white/65 leading-relaxed">
              Use our structured quote request form to share part specifications, materials and
              quantities in one go.
            </p>
            <Link to="/quote" className="btn-primary mt-6">
              Request a Quote
            </Link>
          </div>

          <div className="border-t border-white/10 pt-6">
            <div className="line-mono-label mb-2">[ Map · 28.8955° N · 76.6066° E ]</div>
            <div className="aspect-[4/3] relative bg-ink-100 border border-white/10 overflow-hidden">
              <iframe
                title="Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=76.566%2C28.85%2C76.65%2C28.94&layer=mapnik&marker=28.8955%2C76.6066"
                className="w-full h-full grayscale opacity-90"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
