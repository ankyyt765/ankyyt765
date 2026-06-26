import { useEffect, useState } from "react";
import { fastenersApi } from "@/lib/api";
import { ADMIN } from "@/constants/testIds";
import {
  ArrowUpRight,
  SignOut,
  Trash,
  PencilSimple,
  Plus,
  X,
  Package,
  FileText,
} from "@phosphor-icons/react";

const TOKEN_KEY = "gfs_admin_token";

const EMPTY_PRODUCT = {
  name: "",
  category: "Pins",
  description: "",
  materials: "",
  finishes: "",
  standards: "",
  image_url: "",
  sku: "",
  featured: false,
};

export default function AdminPage() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || "");
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem(TOKEN_KEY));
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(null); // product being edited
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loggedIn) refresh();
  }, [loggedIn]); // eslint-disable-line

  async function refresh() {
    try {
      const [p, q, s] = await Promise.all([
        fastenersApi.listProducts(),
        fastenersApi.adminListQuotes(token),
        fastenersApi.adminStats(token),
      ]);
      setProducts(p);
      setQuotes(q);
      setStats(s);
    } catch (e) {
      setError(e?.response?.data?.detail || "Failed to load");
      if (e?.response?.status === 401) logout();
    }
  }

  async function login(e) {
    e.preventDefault();
    setError("");
    try {
      const r = await fastenersApi.adminLogin(token);
      localStorage.setItem(TOKEN_KEY, r.token);
      setToken(r.token);
      setLoggedIn(true);
    } catch (e) {
      setError(e?.response?.data?.detail || "Invalid admin key");
    }
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setLoggedIn(false);
  }

  function startEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      description: p.description,
      materials: (p.materials || []).join(", "),
      finishes: (p.finishes || []).join(", "),
      standards: (p.standards || []).join(", "),
      image_url: p.image_url || "",
      sku: p.sku || "",
      featured: !!p.featured,
    });
  }

  function startNew() {
    setEditing("new");
    setForm(EMPTY_PRODUCT);
  }

  async function saveProduct(e) {
    e.preventDefault();
    setError("");
    const payload = {
      name: form.name,
      category: form.category,
      description: form.description,
      materials: form.materials.split(",").map((s) => s.trim()).filter(Boolean),
      finishes: form.finishes.split(",").map((s) => s.trim()).filter(Boolean),
      standards: form.standards.split(",").map((s) => s.trim()).filter(Boolean),
      image_url: form.image_url || null,
      sku: form.sku || null,
      featured: !!form.featured,
    };
    try {
      if (editing === "new") {
        await fastenersApi.adminCreateProduct(token, payload);
      } else {
        await fastenersApi.adminUpdateProduct(token, editing.id, payload);
      }
      setEditing(null);
      refresh();
    } catch (e) {
      setError(e?.response?.data?.detail || "Failed to save");
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product?")) return;
    await fastenersApi.adminDeleteProduct(token, id);
    refresh();
  }

  async function changeQuoteStatus(id, status) {
    await fastenersApi.adminUpdateQuote(token, id, status);
    refresh();
  }

  async function deleteQuote(id) {
    if (!window.confirm("Delete this quote?")) return;
    await fastenersApi.adminDeleteQuote(token, id);
    refresh();
  }

  // ===== Login screen =====
  if (!loggedIn) {
    return (
      <main className="bg-ink-0 text-white min-h-screen pt-32 pb-24">
        <div className="container mx-auto px-4 md:px-8 max-w-md">
          <div className="line-mono-label !text-flame mb-4">[ ADMIN · CONTROL ROOM ]</div>
          <h1 className="font-display font-black uppercase text-4xl md:text-5xl tracking-tight">
            Restricted.
          </h1>
          <p className="text-white/65 mt-3">Enter admin key to manage products and quotes.</p>
          <form onSubmit={login} className="border border-white/10 bg-ink-100 p-6 mt-8 space-y-4">
            <label className="block">
              <span className="line-mono-label">Admin Key</span>
              <input
                data-testid={ADMIN.loginInput}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                type="password"
                placeholder="Enter your admin key"
                className="w-full bg-ink-0 border border-white/15 px-4 py-3 mt-2 font-mono text-sm focus:outline-none focus:border-flame"
              />
            </label>
            {error && <p className="text-flame font-mono text-sm">{error}</p>}
            <button type="submit" data-testid={ADMIN.loginBtn} className="btn-primary w-full justify-center">
              Authenticate <ArrowUpRight size={14} weight="bold" />
            </button>
            <p className="text-xs text-white/40 font-mono">Default dev key: gfs-admin-2025</p>
          </form>
        </div>
      </main>
    );
  }

  // ===== Dashboard =====
  return (
    <main className="bg-ink-0 text-white min-h-screen pt-28 pb-24">
      <div className="container mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="line-mono-label !text-flame mb-2">[ CONTROL ROOM ]</div>
            <h1 className="font-display font-black uppercase text-4xl md:text-5xl tracking-tight">
              Admin Dashboard
            </h1>
          </div>
          <button
            data-testid={ADMIN.logoutBtn}
            onClick={logout}
            className="btn-ghost"
          >
            Logout <SignOut size={14} weight="bold" />
          </button>
        </div>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-white/10 border border-white/10 mb-10">
            <StatCell label="Products" value={stats.products} />
            <StatCell label="Total Quotes" value={stats.quotes_total} />
            <StatCell label="New / Unread" value={stats.quotes_new} highlight />
          </div>
        )}

        <div className="flex gap-2 mb-6">
          <TabBtn active={tab === "products"} onClick={() => setTab("products")} testid={ADMIN.tabProducts}>
            <Package size={14} weight="duotone" /> Products
          </TabBtn>
          <TabBtn active={tab === "quotes"} onClick={() => setTab("quotes")} testid={ADMIN.tabQuotes}>
            <FileText size={14} weight="duotone" /> Quotes
          </TabBtn>
        </div>

        {error && <p className="text-flame font-mono text-sm mb-4">{error}</p>}

        {tab === "products" ? (
          <ProductsTab
            products={products}
            startEdit={startEdit}
            startNew={startNew}
            deleteProduct={deleteProduct}
          />
        ) : (
          <QuotesTab quotes={quotes} changeStatus={changeQuoteStatus} deleteQuote={deleteQuote} />
        )}
      </div>

      {editing && (
        <ProductEditor
          form={form}
          setForm={setForm}
          onSave={saveProduct}
          onClose={() => setEditing(null)}
          isNew={editing === "new"}
        />
      )}
    </main>
  );
}

function StatCell({ label, value, highlight }) {
  return (
    <div className="bg-ink-100 p-6">
      <div className="line-mono-label">{label}</div>
      <div className={`font-display font-black text-4xl mt-2 ${highlight ? "text-flame" : ""}`}>
        {value}
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, children, testid }) {
  return (
    <button
      onClick={onClick}
      data-testid={testid}
      className={`px-5 py-3 text-[0.75rem] uppercase tracking-widest font-mono border transition-colors inline-flex items-center gap-2 ${
        active ? "bg-flame border-flame text-black" : "border-white/15 text-white/70 hover:border-flame"
      }`}
    >
      {children}
    </button>
  );
}

function ProductsTab({ products, startEdit, startNew, deleteProduct }) {
  return (
    <div className="border border-white/10 bg-ink-100">
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <span className="line-mono-label">[ {products.length} ITEMS ]</span>
        <button data-testid={ADMIN.newProductBtn} onClick={startNew} className="btn-primary">
          <Plus size={14} weight="bold" /> New Product
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-ink-200 text-white/60">
            <tr>
              <Th>Name</Th>
              <Th>SKU</Th>
              <Th>Category</Th>
              <Th>Featured</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-white/5 hover:bg-white/[0.02]">
                <Td>
                  <div className="font-display font-bold uppercase">{p.name}</div>
                  <div className="text-white/40 text-xs line-clamp-1">{p.description}</div>
                </Td>
                <Td className="font-mono text-xs">{p.sku || "—"}</Td>
                <Td className="font-mono text-xs">{p.category}</Td>
                <Td className="font-mono text-xs">{p.featured ? "★" : "—"}</Td>
                <Td className="text-right">
                  <div className="inline-flex gap-2">
                    <button
                      data-testid={ADMIN.productEditBtn(p.id)}
                      onClick={() => startEdit(p)}
                      className="w-9 h-9 border border-white/15 hover:border-flame inline-flex items-center justify-center"
                      aria-label="Edit"
                    >
                      <PencilSimple size={14} />
                    </button>
                    <button
                      data-testid={ADMIN.productDeleteBtn(p.id)}
                      onClick={() => deleteProduct(p.id)}
                      className="w-9 h-9 border border-white/15 hover:border-red-500 inline-flex items-center justify-center"
                      aria-label="Delete"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function QuotesTab({ quotes, changeStatus, deleteQuote }) {
  return (
    <div className="border border-white/10 bg-ink-100">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <span className="line-mono-label">[ {quotes.length} REQUESTS ]</span>
        <span className="line-mono-label">[ NEW · CONTACTED · CLOSED ]</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-ink-200 text-white/60">
            <tr>
              <Th>Name / Co.</Th>
              <Th>Email</Th>
              <Th>Product</Th>
              <Th>Qty</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => (
              <tr key={q.id} className="border-t border-white/5 align-top">
                <Td>
                  <div className="font-display font-bold">{q.name}</div>
                  <div className="text-white/40 text-xs">{q.company || "—"}</div>
                </Td>
                <Td className="font-mono text-xs break-all">{q.email}</Td>
                <Td>
                  <div className="text-xs font-mono">{q.product_type}</div>
                  <div className="text-white/40 text-xs">
                    {q.material} {q.finish ? `· ${q.finish}` : ""}
                  </div>
                  {q.specifications && (
                    <div className="text-white/50 text-xs mt-1 line-clamp-2">{q.specifications}</div>
                  )}
                </Td>
                <Td className="font-mono text-xs">{q.quantity || "—"}</Td>
                <Td>
                  <select
                    data-testid={ADMIN.quoteStatusSelect(q.id)}
                    value={q.status}
                    onChange={(e) => changeStatus(q.id, e.target.value)}
                    className="bg-ink-0 border border-white/15 px-2 py-1 text-xs font-mono focus:border-flame focus:outline-none"
                  >
                    <option value="new">NEW</option>
                    <option value="contacted">CONTACTED</option>
                    <option value="closed">CLOSED</option>
                  </select>
                </Td>
                <Td className="font-mono text-xs text-white/50">
                  {new Date(q.created_at).toLocaleDateString()}
                </Td>
                <Td>
                  <button
                    data-testid={ADMIN.quoteDeleteBtn(q.id)}
                    onClick={() => deleteQuote(q.id)}
                    className="w-9 h-9 border border-white/15 hover:border-red-500 inline-flex items-center justify-center"
                    aria-label="Delete quote"
                  >
                    <Trash size={14} />
                  </button>
                </Td>
              </tr>
            ))}
            {quotes.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-white/40 font-mono uppercase tracking-widest text-xs">
                  No quote requests yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const Th = ({ children, className = "" }) => (
  <th className={`text-left px-4 py-3 line-mono-label font-normal ${className}`}>{children}</th>
);
const Td = ({ children, className = "" }) => <td className={`px-4 py-4 ${className}`}>{children}</td>;

function ProductEditor({ form, setForm, onSave, onClose, isNew }) {
  const upd = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <form
        onSubmit={onSave}
        className="bg-ink-100 border border-white/10 w-full max-w-3xl my-8 p-6 md:p-8 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display font-black uppercase text-2xl tracking-tight">
            {isNew ? "New Product" : "Edit Product"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-white/60 hover:text-white">
            <X size={22} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <EditorField label="Name *">
            <input
              data-testid={ADMIN.productNameInput}
              required
              value={form.name}
              onChange={upd("name")}
              className={editorCls}
            />
          </EditorField>
          <EditorField label="Category *">
            <input
              data-testid={ADMIN.productCategoryInput}
              required
              value={form.category}
              onChange={upd("category")}
              className={editorCls}
            />
          </EditorField>
          <EditorField label="SKU">
            <input value={form.sku} onChange={upd("sku")} className={editorCls} />
          </EditorField>
          <EditorField label="Image URL">
            <input value={form.image_url} onChange={upd("image_url")} className={editorCls} />
          </EditorField>
        </div>
        <EditorField label="Description *">
          <textarea
            data-testid={ADMIN.productDescInput}
            required
            value={form.description}
            onChange={upd("description")}
            rows={3}
            className={editorCls}
          />
        </EditorField>
        <EditorField label="Materials (comma-separated)">
          <input value={form.materials} onChange={upd("materials")} className={editorCls} />
        </EditorField>
        <EditorField label="Finishes (comma-separated)">
          <input value={form.finishes} onChange={upd("finishes")} className={editorCls} />
        </EditorField>
        <EditorField label="Standards (comma-separated)">
          <input value={form.standards} onChange={upd("standards")} className={editorCls} />
        </EditorField>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!!form.featured}
            onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
          />
          <span className="line-mono-label">Featured on Homepage</span>
        </label>

        <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" data-testid={ADMIN.productSaveBtn} className="btn-primary">
            Save Product
          </button>
        </div>
      </form>
    </div>
  );
}

const editorCls =
  "w-full bg-ink-0 border border-white/15 px-3 py-2 mt-1 text-white font-mono text-sm focus:outline-none focus:border-flame";

function EditorField({ label, children }) {
  return (
    <label className="block">
      <span className="line-mono-label">{label}</span>
      {children}
    </label>
  );
}
