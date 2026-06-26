# Global Fasteners Solution — PRD

## Problem Statement
"Create a next level website for global fasteners solution make it full unique and stylish, full responsive and attractive. Scrape content from globalfastenersolution.com."

## Architecture
- **Stack:** FastAPI + MongoDB (Motor) + React 19 (CRA + Tailwind + shadcn) + React Router 7.
- **Design system:** Dark Industrial Luxury — Cabinet Grotesk (display), IBM Plex Sans (body), JetBrains Mono (labels) with a #FF4D00 flame accent on near-black (#050505) surfaces, grid backgrounds, monospace meta lines, marquee headlines.
- **Pages:** `/`, `/products`, `/products/:id`, `/industries`, `/capabilities`, `/about`, `/contact`, `/quote`, `/admin`.
- **Backend (`/app/backend/server.py`)**: products CRUD (admin) + public list/detail with search/category/featured filters; quotes (public POST, admin list/update status/delete); admin login via `X-Admin-Key` header; seeds 9 products on startup.
- **Frontend (`/app/frontend/src`)**: Header (sticky glass nav + mobile drawer) + Footer (marquee + contact). All interactive elements have kebab-case `data-testid`s declared in `src/constants/testIds.js`. API client `src/lib/api.js` uses `REACT_APP_BACKEND_URL/api`.

## User Personas
1. **Procurement / Buyer** — browses catalog, requests quote for stock or custom fasteners.
2. **Engineer** — reads product specs (materials, finishes, standards) before quoting.
3. **GFS Admin** — manages catalog and monitors quote submissions via `/admin`.

## Core Requirements (Static)
- Marketing website with hero, mission, capabilities (bento grid), industries served, featured products, CTA.
- Full product catalog with case-insensitive search and category filter (Pins, Screws, Bolts, Nuts, Washers, Custom).
- Product detail page with specs and Quote CTA.
- Quote request form persists to MongoDB.
- Admin dashboard (key-based auth) to manage products and triage quotes (new / contacted / closed).
- Fully responsive — desktop, tablet, and mobile.

## Implemented (Dec 2025)
- ✅ Backend API with 9 seeded products, product CRUD, quote submission/management, admin guard.
- ✅ Frontend dark industrial design with marquee, blueprint grid, monospace labels.
- ✅ Home / Products / Product Detail / Industries / Capabilities / About / Contact / Quote / Admin pages.
- ✅ Admin login with `gfs-admin-2025` dev key (env-configurable via `ADMIN_KEY`).
- ✅ Test IDs on all interactive elements; tested 100% backend (21/21) and 100% frontend flows.

## Backlog (Prioritised)
**P0**
- (none — MVP complete)

**P1**
- Email integration (Resend / SendGrid) so quote submissions notify `EXPORT@GLOBALFASTENERSSOLUTION.COM` immediately.
- WhatsApp click-to-chat floating button (export inquiries).
- File/drawing upload on quote form (PDF / DXF / STEP) via S3 or GridFS.

**P2**
- Multi-language support (Hindi + English).
- Live chat (Intercom / Crisp).
- Replace `X-Admin-Key` with proper JWT auth + multiple admin users.
- SEO sitemap + schema.org Product / Organization markup.
- Cookie banner & privacy policy page.
- Migrate FastAPI startup/shutdown to `lifespan` handlers.

## Test Credentials
See `/app/memory/test_credentials.md`. Admin Key: `gfs-admin-2025`.
