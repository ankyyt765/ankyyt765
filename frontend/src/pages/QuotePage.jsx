import { useState } from "react";
import { CheckCircle, ArrowUpRight, Warning } from "@phosphor-icons/react";
import { useSearchParams, Link } from "react-router-dom";
import { fastenersApi } from "@/lib/api";
import { QUOTE } from "@/constants/testIds";
import SectionLabel from "@/components/SectionLabel";

const PRODUCT_TYPES = [
  "Dowel Pins",
  "Clevis Pins",
  "Socket Head Cap Screws",
  "Shoulder Bolts",
  "T-Nuts (DIN 508)",
  "Stainless Steel Fasteners",
  "Brass Components",
  "Machine Washers",
  "Custom — Made to Drawing",
  "Other",
];

export default function QuotePage() {
  const [params] = useSearchParams();
  const initialType = params.get("type") || PRODUCT_TYPES[0];
  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    country: "",
    product_type: initialType,
    material: "",
    finish: "",
    quantity: "",
    specifications: "",
    message: "",
  });
  const [status, setStatus] = useState({ submitting: false, success: false, error: null });

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ submitting: true, success: false, error: null });
    try {
      await fastenersApi.submitQuote(form);
      setStatus({ submitting: false, success: true, error: null });
      setForm({
        name: "",
        company: "",
        email: "",
        phone: "",
        country: "",
        product_type: PRODUCT_TYPES[0],
        material: "",
        finish: "",
        quantity: "",
        specifications: "",
        message: "",
      });
    } catch (err) {
      setStatus({
        submitting: false,
        success: false,
        error: err?.response?.data?.detail || "Submission failed. Try again.",
      });
    }
  }

  return (
    <main className="bg-ink-0 text-white pt-32 pb-24">
      <section className="container mx-auto px-4 md:px-8">
        <SectionLabel index={1}>Quote Request</SectionLabel>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h1 className="font-display font-black uppercase text-5xl md:text-6xl leading-[0.9] tracking-tight">
              Send your <span className="text-flame">drawing</span>.
              <br /> Get a quote.
            </h1>
            <p className="mt-6 max-w-md text-white/70 leading-relaxed">
              Provide as much detail as possible — material, finish, thread spec, quantity.
              Our engineering team replies within 24 hours.
            </p>
            <div className="mt-10 space-y-4">
              {[
                "Free engineering review",
                "Material certification on request",
                "Worldwide export packaging",
                "MOQ flexible for custom parts",
              ].map((l) => (
                <div key={l} className="flex items-center gap-3 text-white/85">
                  <CheckCircle size={18} weight="duotone" className="text-flame" />
                  {l}
                </div>
              ))}
            </div>
            <div className="mt-10 border border-white/10 bg-ink-100 p-5">
              <div className="line-mono-label mb-2">Or contact us directly</div>
              <a
                href="mailto:EXPORT@GLOBALFASTENERSSOLUTION.COM"
                className="block font-mono text-flame hover:text-white transition-colors break-all"
              >
                EXPORT@GLOBALFASTENERSSOLUTION.COM
              </a>
              <a href="tel:+919306436094" className="block font-mono text-white/70 hover:text-white mt-2">
                +91 93064 36094
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              data-testid={QUOTE.form}
              onSubmit={onSubmit}
              className="border border-white/10 bg-ink-100 p-6 md:p-10 space-y-6"
            >
              {status.success && (
                <div
                  data-testid={QUOTE.success}
                  className="border border-flame/50 bg-flame/10 p-4 flex gap-3 items-start"
                >
                  <CheckCircle size={22} weight="duotone" className="text-flame mt-0.5" />
                  <div>
                    <div className="font-display font-bold uppercase">Request received</div>
                    <p className="text-sm text-white/75 mt-1">
                      Our engineering team will review your specs and respond within 24 hours.
                    </p>
                    <Link to="/products" className="line-mono-label inline-flex gap-2 mt-3 hover:text-white">
                      Browse Catalogue <ArrowUpRight size={12} weight="bold" />
                    </Link>
                  </div>
                </div>
              )}
              {status.error && (
                <div className="border border-red-500/50 bg-red-500/10 p-4 flex gap-3 items-start">
                  <Warning size={20} weight="duotone" className="text-red-400 mt-0.5" />
                  <p className="text-sm text-white/85">{status.error}</p>
                </div>
              )}

              <Row>
                <Field label="Name *" required>
                  <input
                    required
                    data-testid={QUOTE.name}
                    value={form.name}
                    onChange={onChange("name")}
                    className={inputCls}
                  />
                </Field>
                <Field label="Company">
                  <input
                    data-testid={QUOTE.company}
                    value={form.company}
                    onChange={onChange("company")}
                    className={inputCls}
                  />
                </Field>
              </Row>

              <Row>
                <Field label="Email *" required>
                  <input
                    required
                    type="email"
                    data-testid={QUOTE.email}
                    value={form.email}
                    onChange={onChange("email")}
                    className={inputCls}
                  />
                </Field>
                <Field label="Phone">
                  <input
                    data-testid={QUOTE.phone}
                    value={form.phone}
                    onChange={onChange("phone")}
                    className={inputCls}
                  />
                </Field>
              </Row>

              <Row>
                <Field label="Country">
                  <input
                    data-testid={QUOTE.country}
                    value={form.country}
                    onChange={onChange("country")}
                    className={inputCls}
                  />
                </Field>
                <Field label="Product Type *" required>
                  <select
                    data-testid={QUOTE.productType}
                    value={form.product_type}
                    onChange={onChange("product_type")}
                    className={inputCls}
                  >
                    {PRODUCT_TYPES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </Field>
              </Row>

              <Row>
                <Field label="Material">
                  <input
                    data-testid={QUOTE.material}
                    value={form.material}
                    onChange={onChange("material")}
                    placeholder="SS304, Alloy 12.9, Brass…"
                    className={inputCls}
                  />
                </Field>
                <Field label="Finish">
                  <input
                    data-testid={QUOTE.finish}
                    value={form.finish}
                    onChange={onChange("finish")}
                    placeholder="Zinc plated, Black oxide…"
                    className={inputCls}
                  />
                </Field>
              </Row>

              <Field label="Quantity">
                <input
                  data-testid={QUOTE.quantity}
                  value={form.quantity}
                  onChange={onChange("quantity")}
                  placeholder="e.g. 5,000 pcs"
                  className={inputCls}
                />
              </Field>

              <Field label="Specifications (dimensions / thread / standard)">
                <textarea
                  data-testid={QUOTE.specifications}
                  value={form.specifications}
                  onChange={onChange("specifications")}
                  rows={4}
                  placeholder="M8 × 30 mm, DIN 912, head height 8 mm…"
                  className={inputCls}
                />
              </Field>

              <Field label="Additional message">
                <textarea
                  data-testid={QUOTE.message}
                  value={form.message}
                  onChange={onChange("message")}
                  rows={3}
                  className={inputCls}
                />
              </Field>

              <button
                type="submit"
                disabled={status.submitting}
                data-testid={QUOTE.submit}
                className="btn-primary w-full justify-center disabled:opacity-50"
              >
                {status.submitting ? "Submitting…" : "Submit Quote Request"}{" "}
                <ArrowUpRight size={14} weight="bold" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

const inputCls =
  "w-full bg-ink-0 border border-white/15 px-4 py-3 text-white placeholder-white/30 font-mono text-sm focus:outline-none focus:border-flame transition-colors";

function Row({ children }) {
  return <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>;
}

function Field({ label, children, required }) {
  return (
    <label className="block space-y-2">
      <span className="line-mono-label">
        {label} {required && <span className="text-flame">*</span>}
      </span>
      {children}
    </label>
  );
}
