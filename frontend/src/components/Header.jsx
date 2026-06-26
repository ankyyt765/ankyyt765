import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { List, X, ArrowUpRight } from "@phosphor-icons/react";
import { NAV } from "@/constants/testIds";

const items = [
  { to: "/", label: "Home", id: NAV.home },
  { to: "/products", label: "Products", id: NAV.products },
  { to: "/industries", label: "Industries", id: NAV.industries },
  { to: "/capabilities", label: "Capabilities", id: NAV.capabilities },
  { to: "/about", label: "About", id: NAV.about },
  { to: "/contact", label: "Contact", id: NAV.contact },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [loc.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-black/70 backdrop-blur-xl border-b border-white/10" : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 md:px-8 flex items-center justify-between h-16 md:h-20">
        <Link to="/" data-testid={NAV.brand} className="flex items-center gap-3 group">
          <div className="w-9 h-9 border border-white/30 flex items-center justify-center group-hover:border-flame transition-colors">
            <div className="w-3 h-3 bg-flame group-hover:bg-white transition-colors" />
          </div>
          <div className="leading-tight">
            <div className="font-display font-black uppercase text-[0.95rem] md:text-base tracking-tight">
              Global Fasteners
            </div>
            <div className="line-mono-label !text-[0.6rem]">Precision · Engineered · Since 2019</div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === "/"}
              data-testid={it.id}
              className={({ isActive }) =>
                `px-4 py-2 text-[0.78rem] uppercase tracking-widest font-mono transition-colors ${
                  isActive ? "text-flame" : "text-white/80 hover:text-white"
                }`
              }
            >
              {it.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/quote" data-testid={NAV.quoteCTA} className="hidden sm:inline-flex btn-primary">
            Request Quote <ArrowUpRight weight="bold" size={14} />
          </Link>
          <button
            data-testid={NAV.mobileToggle}
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden w-10 h-10 border border-white/20 flex items-center justify-center hover:border-flame transition-colors"
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <List size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-black/95 backdrop-blur-xl border-t border-white/10">
          <div className="container mx-auto px-4 py-6 flex flex-col gap-1">
            {items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                end={it.to === "/"}
                data-testid={`${it.id}-mobile`}
                className={({ isActive }) =>
                  `py-3 border-b border-white/5 font-mono uppercase tracking-widest text-sm ${
                    isActive ? "text-flame" : "text-white/80"
                  }`
                }
              >
                {it.label}
              </NavLink>
            ))}
            <Link to="/quote" className="btn-primary mt-4 justify-center">
              Request Quote <ArrowUpRight weight="bold" size={14} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
