# Master Plan (Agent Review and Build Blueprint)

Status: Client decisions recorded, ready for Sprint 1 sign-off
Last updated: 2026-12-16
Sources reviewed: `/design` (19 screenshots, 18 HTML mockups, `DESIGN.md`), `/docs/Visual Replica Spec and Plan Changes v1.1.docx`
Missing source: The original Master Plan document referenced by v1.1 was not present in `/docs`.

---

## 1. Executive Summary

We are building a fast, mobile-first e-commerce storefront and lightweight admin console for a Nigerian creative casual fashion brand serving men and women, where every visit is designed to convert into a verified WhatsApp order. The visual target is the bold dark-mode aesthetic in `design/img_20261210_wa0004.jpg/screen.png` and `Visual Replica Spec and Plan Changes v1.1.docx`: `#0B0B0B` background, `#F5B700` yellow-gold accent, `Poppins` typography, high-impact hero with cut-out photography and brush lettering, 6-column category cards, and light `#F2F2F2` product cards. The site supports gender-aware navigation and filtering (`Men`, `Women`, `Unisex`), a personal founder story (`Our Story`), a slide-over shopping bag drawer, and server-validated WhatsApp checkout. The stack is Next.js (App Router, TypeScript, Tailwind CSS) backed by Supabase (PostgreSQL, Auth, Storage, Row Level Security) and deployed on Vercel. All prices, stock counts, and order totals are computed server-side to prevent tampering, overselling, and duplicate submissions. No application code will be written until the open brand, visual, and operational decisions in Section 12 are approved.

---

## 2. Findings (Design Audit, Engineering Audit, Source Conflicts)

### 2.1 Blocker Findings

1. **Missing original Master Plan document (`/docs`)**
   - Evidence: `/docs` contains only `Visual Replica Spec and Plan Changes v1.1.docx`. The base Master Plan (referenced for `D1` to `D15`, `FR-02`, `FR-03`, `Section 6`, `Section 9`, `U01` to `U15`) is absent.
   - Impact: Functional requirements, admin scope, and database schema details outside v1.1 must be reconstructed and confirmed before build.

2. **Brand identity and visual direction conflict (`v1.1` + `img_20261210_wa0004.jpg/screen.png` vs. Stitch mockups + `DESIGN.md`)**
   - Evidence: `v1.1` Section 1 and Section 3 specify a bold creative casual brand for men and women using `#0B0B0B`, `#F5B700`, `Poppins`, light `#F2F2F2` product cards, cut-out hero model group, and `Our Story` with a survivor/dreamer narrative. In contrast, all 18 Stitch mockups (`eni_desktop_*`, `eni_mobile_*`) and `design/eni/DESIGN.md` depict `ENIÉ`, a "quiet luxury Nigerian menswear" brand with `#0A0A0A`, `#C9A24B` muted gold, `Barlow Condensed` uppercase display type, dark `#161616` product cards, `Journal`, and Lagos atelier bespoke tailoring copy.
   - Rule applied: Per instructions, `v1.1` overrides the earlier Master Plan, and conflicts between documents and mockups are recorded here for your confirmation rather than guessed.

3. **Missing screens in `/design` for required user and admin flows**
   - Evidence: `/design` covers 9 desktop and 9 mobile screens, plus the reference image. There are no mockups for: **Track Order**, **Size Guide** (linked from `eni_desktop_product_detail_page/screen.png`), **Legal pages** (Privacy Policy, Terms of Service, Shipping & Returns linked in footers), **404 page**, **Search overlay/results**, **Account/Wishlist page** (icons present in header and mobile bottom bar), or **Admin screens** (orders, products, stock, categories).

### 2.2 High-Severity Findings

4. **Internal token conflict inside `design/eni/DESIGN.md`**
   - Evidence: Lines 4 to 50 (YAML frontmatter) define Material 3 tokens (`surface: #131313`, `primary: #ebc166`, `on-surface: #e5e2e1`, `tertiary: #b1c5ff`), while lines 150 to 156 (Markdown prose) define `#0A0A0A`, `#141414`, `#C9A24B`, `#F4EFE6`, `#9E988E`, `#262626`, and `eni_desktop_storefront/code.html` uses `#0A0A0A`, `#121212`, `#161616`, `#C9A24B`, `#F4EFE6`.
   - Resolution: Adopt `v1.1` Section 3.1 tokens (`#0B0B0B`, `#141414`, `#F5B700`, `#F2F2F2`, `#FFFFFF`, `#B3B3B3`) once confirmed.

5. **Gender mismatch in Stitch mockups vs. `v1.1` requirements**
   - Evidence: `v1.1` Section 1 and Section 7 require Men, Women, and Unisex products, navigation (`Men`, `Women`), and dual-tab Size Guide. All Stitch mockups target men only ("modern Nigerian gentleman"), with only isolated women's imagery appearing accidentally (e.g., `Outerwear` category card in `eni_desktop_storefront/screen.png`, `Handwoven Aso-Oke Scarf` in `eni_desktop_shop_collection_page/screen.png`, `Lagos Linen Kaftan` in `eni_mobile_storefront/screen.png`).

6. **Defective AI-generated product photos in Stitch mockups**
   - Evidence: `eni_desktop_shop_collection_page/screen.png` (Lagos Linen Tailored Shirt, Pleated Wool Trousers), `eni_mobile_shop_collection_page/screen.png` (Merino Knit Polo), `eni_mobile_product_detail_page/screen.png` (Merino Knit Polo, thumbnail 3), and `eni_desktop_lookbook_editorial_page/screen.png` (Look 01, Look 02) show screenshots of web UIs inside product image frames. These cannot be used in production.

7. **Mobile viewport zoom lock accessibility violation in Stitch HTML**
   - Evidence: `eni_mobile_storefront/code.html` line 5 sets `maximum-scale=1.0, user-scalable=no`, which blocks pinch-to-zoom for low-vision users (WCAG 1.4.4 failure). Must be removed.

8. **Order enumeration and unauthenticated checkout risks**
   - Evidence: `eni_desktop_checkout_whatsapp_concierge_confirmation/screen.png` displays sequential-looking `Order #ENIE-8492`. If public `/orders/[id]` or Track Order accepts short sequential IDs without a token or phone verification, anyone can enumerate customer orders and personal details.

### 2.3 Medium-Severity Findings

9. **Block-by-block divergence between `img_20261210_wa0004.jpg/screen.png` (Reference) and `eni_desktop_storefront/screen.png` (Client Stitch)**
   - **Announcement bar**: Reference is 34 px with left icons + vertical dividers and right `Follow Us:` + 5 social icons; Stitch uses `#050505` with 3 social icons and no `1px #222` crisp height match. Appears accidental/template drift.
   - **Header**: Reference is 66 px sticky transparent over hero image (model heads cross behind header); Stitch is 80 px (`h-20`) solid/blur bar above a padded hero. Intentional for quiet luxury, but conflicts with `v1.1` Section 3.2.
   - **Hero**: Reference is 415 px total including header, white heavy italic + gold brush `VIBE`, cut-out 3-person group over `#F5B700` hatched circle, rotated script tagline, slider arrows and dots; Stitch is a tall 2-column split with a rounded rectangular studio photo and no slider, circle, or script tagline. Intentional under old brief; conflicts with `v1.1`.
   - **Trust strip**: Reference is 50 px with `#F5B700` 22 px vertical dividers; Stitch omits the gold vertical dividers and uses taller vertical padding.
   - **Shop by Category**: Reference has 2 px gold bar above title, 6 cards at 146 px height, 14 px gaps, centered icon + label + `Shop Now ->`, and decorative gold slashes bleeding off the left edge; Stitch omits the 2 px gold bar, decorative slashes, and category icons, and left-aligns labels.
   - **Latest Drops**: Reference has 6 light `#F2F2F2` cards with green `New` (`#3DB54A`) and red `Sale` (`#E53935`) badges; Stitch has 4 dark `#161616` cards with gold `New`/`Sale` badges and adds an extra `Order on WhatsApp` button per card.

10. **Navigation bloat vs. `v1.1` limit**
    - Evidence: `eni_desktop_about_us_atelier_story_page/screen.png` has 7 nav items (`Home`, `Shop`, `Collections`, `Lookbook`, `About Us`, `Journal`, `Contact`). `v1.1` Section 7.1 caps main navigation at 6 items or fewer and moves `Blog`/`Journal` to Phase 2.

11. **Accessibility, Contrast, and Tap Target issues**
    - Evidence: In `v1.1`, `text-muted` (`#B3B3B3`) on `#0B0B0B` has ~9.3:1 contrast (passes AAA), `#FFFFFF` on `#0B0B0B` is 19.6:1 (passes AAA), `#0B0B0B` on `#F5B700` is ~10.8:1 (passes AAA). However, `accent` (`#F5B700`) text on `#F2F2F2` light product cards is only ~1.7:1 (FAILS WCAG AA) and `#FFFFFF` on `#3DB54A` (`New` badge) is ~2.6:1 (FAILS normal text AA, passes only for large/bold if darkened slightly to `#248A32`).
    - Tap targets: Mobile wishlist heart (`26 px` circle in `v1.1`), slider dots (`8-10 px`), and `Remove` text links in `eni_mobile_shopping_bag_drawer/screen.png` are below the `44x44 px` minimum touch target (WCAG 2.5.5 / Fitts's Law). They need invisible `44x44 px` hit-area padding.

### 2.4 Low-Severity Findings

12. **Copyright year and placeholder data inconsistencies**
    - Evidence: Stitch footers alternate between `© 2025 ENIÉ Lagos` (`eni_desktop_shop_collection_page/screen.png`) and `© 2026 ENIÉ Menswear` (`eni_mobile_storefront/screen.png`), and show fabricated Victoria Island addresses (`14 Adeola Odeku Street`) and phone numbers (`+234 800 000 0000`). All must be replaced with verified client data or `[PLACEHOLDER]` markers.

13. **UX Laws Assessment**
    - **Fitts's Law**: Primary CTAs (`Add to Bag`, `Order on WhatsApp`) are full-width pills on mobile (`44-48 px` tall), good. Small `26 px` heart icons and `Size Guide` links need expanded hit areas.
    - **Hick's Law**: Top nav capped at 6 items (`Home`, `Shop`, `Men`, `Women`, `Our Story`, `Contact`) and Shop category pills kept to 6-8 items reduces choice overload.
    - **Miller's Law**: Checkout confirmation groups next steps into 3 numbered items; trust strip uses 4 columns; category row uses 6 cards.
    - **Doherty Threshold (<400 ms)**: Cart drawer open/close, quantity updates, and filter transitions must respond in `<100 ms` optimistically; server calls use skeleton/loading states.
    - **Postel's Law**: Phone number input for WhatsApp/checkout should accept `080...`, `+234...`, or `234...` and normalize cleanly on the server.
    - **Jakob's Law**: Header icons (Search, Account, Bag right; Hamburger left on mobile) and slide-over cart drawer match standard e-commerce mental models.

### 2.5 Screen Coverage Matrix

| Screen / State | Desktop Mockup | Mobile Mockup | Notes |
| :--- | :--- | :--- | :--- |
| Home / Storefront | Covered (Conflict: Stitch vs Ref) | Covered (Stitch only) | Reference is 1280x853 desktop only; mobile 390px must follow `v1.1` Section 3.3 |
| Shop / Collection | Covered (Stitch) | Covered (Stitch) | Needs Men/Women tabs and gender filter per `v1.1` |
| Product Detail (PDP) | Covered (Stitch) | Covered (Stitch) | Needs out-of-stock state, gender size guide modal |
| Cart Drawer (Filled) | Covered (Stitch) | Covered (Stitch) | Needs server stock warning and delivery fee display |
| Cart Drawer (Empty) | Covered (Stitch) | Covered (Stitch) | Update copy from "menswear" to men and women |
| Dedicated Cart Page | Missing | Missing | Optional if Cart Drawer handles full flow; confirm |
| Checkout / Order Confirmed | Covered (Stitch, combined) | Covered (Stitch, combined) | Missing customer shipping/contact input step before confirmation |
| Track Order | Missing | Missing | Needs design using `v1.1` tokens |
| About / Our Story | Covered (Stitch) | Covered (Stitch) | Copy and tone must be replaced per `v1.1` Section 8.1 |
| Contact / Appointments | Covered (Stitch) | Covered (Stitch) | Confirm if physical atelier appointments exist |
| Lookbook / Collections | Covered (Stitch) | Covered (Stitch) | `v1.1` merges Collections into Shop dropdown or keeps as page |
| Size Guide | Missing (link only) | Missing (link only) | Needs Men's and Women's tabs per `v1.1` |
| Legal (Privacy, Terms, Returns) | Missing (footer links only) | Missing (footer links only) | Standard dark-mode prose layout |
| 404 / Not Found | Missing | Missing | Standard dark-mode error page with `Shop Now` CTA |
| Search / Account / Wishlist | Missing (icons only) | Missing (icons only) | Confirm if Account is v1 or deferred |
| Admin Screens | Missing | Missing | Orders, Products, Inventory, Categories, Settings |

---

## 3. Decisions Table

| # | Decision | Recommendation | Alternative | Why | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| D1 | Brand Name | `ENIÉ` (confirmed by client) | Placeholder `BRAND_NAME` | Client confirmed `ENIÉ` | **Confirmed** |
| D2 | Visual Direction | `v1.1` + Reference (`#0B0B0B`, `#F5B700`, `Poppins`, `#F2F2F2` cards) | Stitch Quiet Luxury (`#0A0A0A`, `#C9A24B`, `Barlow Condensed`, dark cards) | Client confirmed `v1.1` + reference visual direction | **Confirmed** |
| D3 | Gender Scope | Men, Women, Unisex with `Men` and `Women` nav/tabs (no footwear) | Menswear only (as in Stitch) | Required by `v1.1`; client confirmed no footwear at launch | **Confirmed** |
| D4 | Checkout Channel | Server-logged order + `https://wa.me/2347070022244` deep link | Pure client-side `wa.me` with no database | Client provided `07070022244` (normalized to `2347070022244`, removing leading `0`) | **Confirmed** |
| D5 | Tech Stack | Next.js 15 (App Router, TS), Tailwind CSS, Supabase, Vercel | Shopify / WooCommerce | Full visual fidelity control, zero platform fees, already in `v1.1` | **Confirmed (v1.1)** |
| D6 | Checkout Input Step | Quick checkout step (Name, Phone, Delivery Area/Address, Note) before Order Confirmed | Direct WhatsApp button from drawer with no form | Client confirmed Delivery Area/Address checkout step before opening WhatsApp | **Confirmed** |
| D7 | Account / Login for Shoppers | Guest checkout + localStorage Wishlist/Bag in v1; Auth reserved for Admin | Full customer accounts in v1 | Reduces friction to WhatsApp order; avoids unused auth complexity | **Recommended (Confirm)** |
| D8 | Blog / Journal | Defer to Phase 2; replace nav item with `Our Story` | Include Blog in v1 | Explicitly specified in `v1.1` Section 7.2 | **Confirmed (v1.1)** |
| D9 | Physical Store / Contact | Online-only store; Contact + WhatsApp inquiry form (no physical address or fitting booking) | Victoria Island atelier appointments | Client confirmed no physical store for now; email `eniewrld14@gmail.com` | **Confirmed** |
| D10 | Stock Reservation | Decrement stock atomically on order creation; auto-release unconfirmed orders after 24h (or admin cancel) | No stock tracking in v1 | Prevents overselling limited runs without manual spreadsheets | **Recommended (Confirm)** |
| D11 | Hero Copy | Option B: `CREATIVE FASHION BRAND` / `STYLE WITH HEART` / `Bright and real` | Option A or Option C | Client selected Option B from `v1.1` Section 8.2 | **Confirmed** |
| D12 | Active Social Links | WhatsApp (`wa.me/2347070022244`), Snapchat (`snapchat.com/t/pgEnujiL`), TikTok (`tiktok.com/@enny.0g`) | 5 reference icons | Only show active client accounts per `v1.1` Section 4 | **Confirmed** |

---

## 4. Design System (Implementation-Ready Spec)

All tokens below are derived from `v1.1` Section 3.1 (and will be stored in `src/styles/tokens.css` and `tailwind.config.ts` so a single variable change updates the entire app).

### 4.1 Color Tokens

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0B0B` | Page background, solid scrolled header |
| `--bg-surface` | `#141414` | Drawers, modals, inputs, admin panels |
| `--bg-card-light` | `#F2F2F2` | Product card background (Home & Shop) |
| `--border-subtle` | `#262626` | Hairline dividers, card borders, input borders |
| `--border-announcement` | `#222222` | Announcement bar bottom border |
| `--text-primary` | `#FFFFFF` | Primary headings and body on dark surfaces |
| `--text-muted` | `#B3B3B3` | Sublines, captions, secondary labels on dark |
| `--text-on-light` | `#0B0B0B` | Product title, price, primary text on `#F2F2F2` cards and `#F5B700` buttons |
| `--text-muted-on-light` | `#525252` | Struck-through old price and secondary text on `#F2F2F2` cards (WCAG AA compliant) |
| `--accent` | `#F5B700` | Primary CTA fill, active nav underline, icons, accent circle |
| `--accent-hover` | `#FFC933` | Primary CTA hover fill |
| `--badge-new` | `#248A32` | `New` badge (darkened from `#3DB54A` to pass 4.5:1 white-text contrast; or `#0B0B0B` text on `#3DB54A`) |
| `--badge-sale` | `#D32F2F` | `Sale` badge (`#E53935` adjusted for 4.5:1+ white-text contrast) |
| `--scrim` | `rgba(11, 11, 11, 0.78)` | Drawer and modal backdrop |

### 4.2 Typography (`Poppins` + Script Asset)

- **Primary Font**: `Poppins` (Google Fonts via `next/font/google`, weights `400`, `500`, `600`, `700`, `800`, plus `800 italic`).
- **Script Font**: `Yellowtail` or `Kaushan Script` for rotated hero tagline (until designer supplies SVG).
- **Type Scale**:
  - `hero-line-1`: `64px` desktop / `40px` mobile, weight `800 italic`, line-height `0.95`, uppercase.
  - `hero-brush-word`: `110px` desktop / `64px` mobile (SVG asset).
  - `hero-subline`: `17px`, weight `400`, line-height `1.5`, max-width `300px`.
  - `section-title`: `20px`, weight `600`, line-height `1.3`.
  - `section-subline`: `11px`, weight `400`, `--text-muted`.
  - `nav-item`: `13px`, weight `500`.
  - `announcement`: `11px`, weight `500`.
  - `card-title`: `13px`, weight `500` (`--text-on-light` on `#F2F2F2`).
  - `card-price`: `14px`, weight `700` (`--text-on-light`).
  - `badge`: `10px`, weight `700`, `18px` height, pill (`9999px`).
  - `button-primary`: `14px`, weight `600`, `--text-on-light` on `--accent`.

### 4.3 Layout, Spacing, and Radii

- **Container**: Max-width `1096px` centered (`94px` side margins at `1280px` viewport). Full-bleed hero background.
- **Section gaps**: `16px` from trust strip to `Shop by Category` header, `16px` header to cards, `30px` cards to `Latest Drops` header.
- **Grid gaps**: `14px` between category cards and product cards (6 columns on `>=1024px`, 3 columns on `768px`, 2 columns for products and horizontal snap scroll showing ~2.3 cards for categories at `390px`).
- **Radii**: `10px` for category cards, product cards, and inputs; `9999px` (pill) for buttons, filter chips, size pills, and badges.
- **Icons**: `Lucide` line icons, `1.5px` stroke width.

### 4.4 Component Inventory and States

Every reusable component must implement these states:
1. **Primary / Secondary Pill Button**: `default`, `hover` (`#FFC933`, arrow shifts `+4px`), `pressed` (`scale(0.97)`), `focus-visible` (`2px solid #F5B700` offset `2px`), `loading` (inline spinner, width preserved, disabled), `disabled` (`opacity: 0.5`, `cursor: not-allowed`).
2. **Product Card (`#F2F2F2`)**: `default`, `hover` (desktop only: `-4px` translateY, image `scale(1.04)` over `300ms`), `out-of-stock` (muted overlay + `Sold Out` badge, quick-add disabled), `wishlist-active` (filled gold/red heart), `loading` (skeleton shimmer). Wishlist button uses `26px` visual circle inside a `44x44px` accessible hit target.
3. **Category Card**: `default`, `hover` (image `scale(1.04)`), `loading` (skeleton).
4. **Size / Filter Chip**: `default`, `hover`, `selected` (`#F5B700` border/fill), `out-of-stock` (strikethrough + disabled), `focus-visible`.
5. **Input / Select / Textarea**: `default` (`#141414` bg, `1px #262626` border), `focus` (`#F5B700` border), `error` (`#D32F2F` border + inline error message), `disabled`.
6. **Cart Drawer**: `empty` (CTA to Shop), `filled` (item list, quantity `-`/`+`, remove, note, subtotal, WhatsApp checkout), `loading` (during order submission), `error` (stock changed or network error banner).
7. **Header & Mobile Bottom Nav**: `transparent` at `scrollY <= 20px`, `solid #0B0B0B` with `1px #262626` bottom border at `scrollY > 20px` (`200ms` fade).

### 4.5 Motion Rules

- Hero slider crossfade: `600ms`, auto-advance `6000ms`, pauses on hover and when `prefers-reduced-motion: reduce` is active.
- Card hover: `300ms ease-out`, disabled on `@media (hover: none)`.
- Button press: `scale(0.97)` over `120ms`.
- Header background transition: `200ms ease`.
- No parallax, no scroll-jacking, no pinned scroll sections.

---

## 5. Architecture

### 5.1 System Layers

1. **Presentation Layer (Next.js App Router + Tailwind CSS)**: Server Components for catalog, PDP, and story pages (fast TTFB, SEO); Client Components strictly for interactive islands (Cart Drawer, Filters, Variant Selector, Checkout Form, Admin Tables).
2. **API / Route Handlers (`src/app/api/*`)**: Stateless REST endpoints for order creation, order tracking lookup, contact/appointment submission, and admin CRUD. Validates all payloads with `zod`.
3. **Data & Auth Layer (Supabase)**: PostgreSQL for catalog, inventory, orders, and audit logs; Supabase Auth for Admin users; Supabase Storage for product/category WebP images.
4. **External Handoff (WhatsApp)**: Server returns a formatted `https://wa.me/<E164_NO_PLUS>?text=...` URL containing the server-verified `order_code`, itemized list, and total.

### 5.2 Data Model (PostgreSQL / Supabase)

- `categories`: `id (uuid PK)`, `name`, `slug (unique)`, `gender ('men' | 'women' | 'unisex')`, `image_url`, `icon_name`, `sort_order`, `is_active`.
- `products`: `id (uuid PK)`, `name`, `slug (unique)`, `description`, `gender ('men' | 'women' | 'unisex')`, `category_id (FK)`, `price_ngn (integer, kobo or whole NGN)`, `compare_at_price_ngn (integer nullable)`, `badge ('new' | 'sale' | 'limited' | null)`, `status ('draft' | 'active' | 'archived')`, `created_at`. Index on `(gender, status)` and `(category_id, status)`.
- `product_variants`: `id (uuid PK)`, `product_id (FK)`, `size ('XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL')`, `color_name`, `color_hex`, `sku (unique)`, `stock_qty (integer >= 0)`, `is_active`.
- `product_images`: `id (uuid PK)`, `product_id (FK)`, `url`, `alt_text`, `sort_order`.
- `orders`: `id (uuid PK)`, `order_code (unique, random 8-char e.g. EN-7K9M2P)`, `access_token_hash`, `idempotency_key (unique uuid)`, `customer_name`, `customer_phone`, `delivery_area`, `delivery_address`, `order_note`, `subtotal_ngn`, `delivery_fee_ngn`, `total_ngn`, `status ('pending_whatsapp' | 'confirmed' | 'paid' | 'dispatched' | 'delivered' | 'cancelled')`, `created_at`, `expires_at`.
- `order_items`: `id (uuid PK)`, `order_id (FK)`, `product_id (FK)`, `variant_id (FK)`, `product_name_snapshot`, `size_snapshot`, `color_snapshot`, `unit_price_ngn_snapshot`, `quantity`.
- `inquiries`: `id (uuid PK)`, `name`, `email`, `phone`, `service_type`, `preferred_date`, `message`, `created_at`.
- `profiles`: `id (uuid PK, FK auth.users)`, `role ('admin' | 'staff' | 'customer')`.

### 5.3 API Contract

- `GET /api/products`: Filter by `gender`, `category`, `sort`, `q`, `page`. Returns active products with variants and primary image.
- `POST /api/orders`: Accepts `{ idempotency_key, customer_name, customer_phone, delivery_area, delivery_address, order_note, items: [{ variant_id, quantity }] }`. Runs inside a Postgres RPC transaction: locks variant rows, verifies `stock_qty >= quantity`, computes prices from `products`, decrements stock, inserts `orders` + `order_items`, returns `{ order_code, access_token, total_ngn, whatsapp_url }`.
- `GET /api/orders/[code]?token=...`: Returns sanitized order summary and status for Track Order / Thank You page.
- `POST /api/inquiries`: Rate-limited contact/appointment submission.
- `POST /api/admin/products`, `PATCH /api/admin/products/[id]`, `PATCH /api/admin/orders/[id]`: Admin-only mutations (restores stock if order moves to `cancelled`).

### 5.4 Environments and Secrets

- Environments: `local` (`.env.local`), `preview` (Vercel PR previews), `production` (Vercel).
- Secrets: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only, never `NEXT_PUBLIC_`), `WHATSAPP_BUSINESS_NUMBER` (digits only, e.g., `234...`), `ORDER_TOKEN_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`.

---

## 6. Security Plan

| Threat | Control | Verification / Test |
| :--- | :--- | :--- |
| **Price tampering** | Client sends only `variant_id` and `quantity`. Server queries `products.price_ngn` and computes totals. | Integration test: submit modified price in payload, assert server ignores it and uses DB price. |
| **Stock overselling (race condition)** | Atomic Postgres RPC `UPDATE product_variants SET stock_qty = stock_qty - qty WHERE id = $1 AND stock_qty >= $2`. | Integration test: 2 concurrent `POST /api/orders` for last 1 item; 1 succeeds (201), 1 fails (409). |
| **Duplicate orders (double-click/retry)** | `idempotency_key` UUID generated per checkout attempt with `UNIQUE` constraint on `orders.idempotency_key`. | Integration test: replay identical `POST /api/orders` twice; assert 1 DB row and identical `order_code`. |
| **Order enumeration** | Random non-sequential `order_code` + SHA-256 hashed `access_token` required for `GET /api/orders/[code]`. | Security test: request `/api/orders/EN-000001` without valid token; assert `403` or `404`. |
| **RLS bypass / data leak** | RLS enabled on all tables. `anon` has `SELECT` only on `active` products/categories/variants; zero `anon` `SELECT` on `orders`/`inquiries`. | Automated Supabase RLS policy test using `anon` key against `orders` table (must return 0 rows / error). |
| **Admin privilege escalation** | Admin routes verify `auth.uid()` + `profiles.role = 'admin'` in both Next.js server handler and Postgres RLS. | Integration test: unauthenticated or non-admin user calls `PATCH /api/admin/orders/[id]`; assert `401`/`403`. |
| **Rate limiting / spam** | Sliding-window rate limit on `POST /api/orders` (e.g., 5/min per IP) and `POST /api/inquiries` (3/min per IP). | Integration test: send 6 rapid requests; assert 6th returns `429 Too Many Requests`. |
| **Malformed WhatsApp links** | Server helper strips `+`, spaces, and leading `0` after country code, validating E.164 digits (`^[1-9]\d{7,14}$`) before building `https://wa.me/<digits>?text=...`. | Unit tests on phone sanitizer with `080...`, `+234 80...`, `23480...`, and invalid strings. |

---

## 7. CI/CD and Quality Gates

- **Branching**: `main` (production), `staging` (pre-release), `feat/<unit-id>-<name>` (short-lived feature branches).
- **PR Checks (GitHub Actions)**:
  1. `typecheck` (`tsc --noEmit`) and `lint` (`eslint` + custom rule banning em/en dashes in copy).
  2. **Unit & Integration Tests** (`Vitest`): pricing calculation, phone/WhatsApp formatter, Zod schemas, order RPC & RLS tests against local/test Supabase.
  3. **E2E Tests** (`Playwright`): browse Men/Women, add to bag, quantity update, checkout form, WhatsApp URL verification, admin status update.
  4. **Visual Regression** (`Playwright` screenshot diff): capture `1280x853` and `390x844` on Home, Shop, PDP, Cart Drawer, Checkout against approved baselines; fail on block height/layout drift beyond tolerances in Section 9.
  5. **Accessibility** (`@axe-core/playwright`): zero `critical` or `serious` WCAG 2.1 AA violations across all pages.
  6. **Lighthouse CI Budgets**: Performance `>= 90`, Accessibility `>= 95`, Best Practices `>= 95`, SEO `>= 95`, LCP `<= 2.5s`, CLS `<= 0.05`.
  7. **Security Scans**: `gitleaks` (secret scan) + `npm audit --audit-level=high` (dependency audit).
- **Deployments & Rollback**: PRs deploy to Vercel Preview; merges to `staging` run full E2E + Lighthouse; merges to `main` deploy to Production with Sentry error tracking and Vercel instant rollback if error rate > 1% or healthcheck fails.

---

## 8. Build Units

Each unit fits one focused working session (~2 to 4 hours).

| Unit | Goal | Files Touched | Dependencies | Acceptance Criteria & Tests |
| :--- | :--- | :--- | :--- | :--- |
| **U01** | Project scaffold, tokens, fonts, CI pipeline | `package.json`, `tailwind.config.ts`, `src/styles/tokens.css`, `.github/workflows/ci.yml` | Approved tokens (D2) | `Poppins` loaded, tokens match Section 4, CI lint/typecheck passes |
| **U02** | Supabase schema, RLS policies, seed data | `supabase/migrations/001_init.sql`, `supabase/seed.sql` | U01, categories (Q4) | Tables, indexes on `(gender, status)`, RLS tests pass, sample Men/Women products seeded |
| **U03** | Layout shell: Announcement bar, Header, Mobile nav, Footer | `src/components/layout/*` | U01 | Sticky 66px header overlays hero, fades at 20px scroll, <=6 nav links, axe-core passes |
| **U04** | Home page blocks (Hero, Trust Strip, Categories, Latest Drops) | `src/app/page.tsx`, `src/components/home/*` | U02, U03 | 6 category cards, 6 `#F2F2F2` product cards, mobile 2-col/scroll snap |
| **U04A** | Visual fidelity pass (Compare and Fix loop) | `src/components/home/*`, `tests/visual/home.spec.ts` | U04 | `1280x853` and `390x844` screenshots pass Section 9 tolerances |
| **U05** | Shop page with Men/Women tabs, category/price/sort filters | `src/app/shop/page.tsx`, `src/components/shop/*` | U02, U03 | URL-synced filters (`?gender=women&category=...`), pagination, Playwright filter test |
| **U06** | Product Detail Page (PDP) + Gender Size Guide modal | `src/app/products/[slug]/page.tsx`, `src/components/pdp/*` | U02, U03 | Gallery, color/size pills, stock state, Men/Women Size Guide tabs, `Add to Bag` |
| **U07** | Persistent Shopping Bag Drawer (filled & empty states) | `src/components/cart/*`, `src/context/cart.tsx` | U06 | LocalStorage persistence, qty `+`/`-`, remove, empty state, live subtotal |
| **U08** | Atomic Order RPC + `POST /api/orders` + WhatsApp URL builder | `supabase/migrations/002_order_rpc.sql`, `src/app/api/orders/route.ts`, `src/lib/whatsapp.ts` | U02 | Unit/integration tests for price tampering, concurrency, idempotency, `wa.me` format |
| **U09** | Checkout form + Order Confirmed + Track Order | `src/app/checkout/page.tsx`, `src/app/orders/[code]/page.tsx`, `src/app/track/page.tsx` | U07, U08 | Form validation, `Open WhatsApp` button, token-gated order lookup |
| **U10** | Our Story, Contact/Inquiries, Legal pages, 404 | `src/app/our-story/page.tsx`, `src/app/contact/page.tsx`, `src/app/legal/*`, `src/app/not-found.tsx` | U03 | Personal story copy (no em/en dashes), rate-limited `/api/inquiries`, legal placeholders |
| **U11** | Admin Auth + Order & Inventory Management | `src/app/admin/*`, `src/app/api/admin/*` | U02, U08 | Admin login, order status updates (cancel restores stock), product/variant CRUD |
| **U12** | SEO (metadata, OG, `sitemap.xml`, `robots.txt`) + Lighthouse/a11y polish | `src/app/sitemap.ts`, `src/app/robots.ts`, `next.config.ts` | U04 to U11 | Lighthouse >=90/95/95/95, zero axe-core serious/critical errors |

**Definition of Done (every unit)**: TypeScript strict passes, unit/integration/E2E tests for the unit pass, `axe-core` reports zero serious/critical violations on touched routes, no `PLACEHOLDER` assets left untracked, and PR passes CI.

---

## 9. Fidelity Plan

- **Primary Visual Target**: `design/img_20261210_wa0004.jpg/screen.png` + `v1.1` Section 3 for Home; Stitch mockups adapted to `v1.1` tokens for Shop, PDP, Cart Drawer, Checkout, Our Story, and Contact.
- **Compare and Fix Loop (Unit U04A)**:
  1. Render built page in Playwright at `1280x853` (desktop) and `390x844` (mobile).
  2. Compare block-by-block against the reference/mockup, log exact pixel/color/alignment deltas, fix, and re-screenshot (up to 3 rounds).
- **Block Height & Spacing Tolerances at 1280 px**:
  - Announcement bar: `34 px` (+/- `2 px`)
  - Header: `66 px` overlaying hero (+/- `2 px`)
  - Hero (including header): `415 px` (+/- `6 px`)
  - Trust strip: `50 px` (+/- `2 px`)
  - Category cards: `146 px` high, `~171 px` wide, `14 px` gaps (+/- `3 px`)
  - Section title to cards gap: `16 px` (+/- `4 px`)
  - Product cards: `~171 px` wide, `14 px` gaps (+/- `3 px`)

---

## 10. Asset Plan

| Asset | Format | Owner | Interim Placeholder |
| :--- | :--- | :--- | :--- |
| Brand Logo + Favicon | SVG + 180/192/512 PNG | Client / Designer | Clean `Poppins` 600 wordmark + simple geometric SVG icon marked `PLACEHOLDER` |
| Hero 3-Person Cut-Out Group | Transparent WebP (`~1400px` wide) | Client shoot | Styled silhouette/placeholder image in exact `700px` right-aligned container (`PLACEHOLDER`) |
| Hero Brush Word (`STORY`/`HEART`) | SVG | Designer | Heavy condensed italic fallback with SVG rough-edge filter (`PLACEHOLDER`) |
| Hero Script Tagline | SVG or `Yellowtail` font | Designer | `Yellowtail` Google Font rotated `-12deg` |
| Gold Hatched Circle & Diagonal Stripes | SVG | Engineering | Hand-coded SVG matching `v1.1` Section 3.2 |
| Concrete Grain Texture | WebP (`<80 KB`) | Engineering | Subtle CSS/SVG noise texture (`PLACEHOLDER`) |
| Category Photos (6+) | WebP, 4:3 (`~600px` wide) | Client shoot | High-contrast placeholder fashion photography (`PLACEHOLDER`) |
| Product Photos | WebP, 4:5 (`>=1000px` wide) | Client shoot | Clean placeholder studio photos (`PLACEHOLDER`); Stitch screenshot-in-screenshot images must NOT be used |
| About / Our Story Portrait | WebP | Client | Warm editorial placeholder (`PLACEHOLDER`) |

---

## 11. Risk Register

| # | Risk | Likelihood | Impact | Mitigation |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Unresolved brand name & visual direction stalls UI build | High | High | Lock Decisions D1 and D2 before starting U01/U03 |
| 2 | Client product photos unavailable at launch | High | Medium | Use clearly tagged `PLACEHOLDER` WebPs and disclose on Our Story if AI/stock used temporarily |
| 3 | Unpaid WhatsApp orders lock up limited stock | Medium | High | Add `expires_at` (e.g., 24h) on `pending_whatsapp` orders with 1-click admin cancel/release |
| 4 | Price or discount mismatch between site and WhatsApp chat | Medium | High | Compute prices exclusively on server and embed immutable `order_code` + itemized summary in `wa.me` text |
| 5 | Race condition oversells last unit in stock | Medium | High | Atomic `UPDATE ... WHERE stock_qty >= qty` inside Postgres RPC transaction |
| 6 | Order enumeration via Track Order | Medium | High | Random `order_code` + hashed `access_token` required for lookup |
| 7 | Contrast failure on `#F2F2F2` cards with yellow/green badges | High | Medium | Use `#0B0B0B` text on `#F5B700` and darken `New`/`Sale` badge greens/reds to meet 4.5:1 AA |
| 8 | Mobile tap targets too small (`26px` heart, `8px` dots) | High | Medium | Wrap small visual icons in `44x44px` transparent hit areas |
| 9 | Spam orders / inquiries exhausting rate or DB | Medium | Medium | IP rate limiting on `POST /api/orders` and `POST /api/inquiries` |
| 10 | Missing Legal / Size Guide content delays launch | Medium | Low | Ship structured templates with `[PLACEHOLDER]` markers for client sign-off |

---

## 12. Remaining Open Questions for You

All core brand, visual, and channel decisions are now locked (`ENIÉ`, `v1.1` bold visual system, Hero Option B, no footwear, online-only with `eniewrld14@gmail.com`, WhatsApp `2347070022244` with leading zero stripped, Snapchat, and TikTok). Only two operational details remain before launch (we can use `v1.1` defaults and `[PLACEHOLDER]` values during Sprint 1 if you prefer to decide later):

1. **Launch Categories:** Should we use the `v1.1` Section 7.1 defaults (Men: `T-Shirts`, `Shirts`, `Trousers and Jeans`, `Hoodies and Jackets`, `Casual Sets`; Women: `Tops`, `Dresses`, `Skirts and Trousers`, `Co-ords and Sets`, `Outerwear`; Both: `Caps and Accessories`), or a smaller subset?
2. **Delivery Fees & Return Window:** What is your delivery fee structure (flat rate, Lagos vs. nationwide, or free threshold) and return window (e.g., 7 or 14 days)?

---

## 13. Proposed First Sprint (Ready Upon Approval)

Once you answer the questions above and approve this plan, Sprint 1 executes the first 3 build units:
1. **U01**: Scaffold Next.js + TypeScript + Tailwind, lock `v1.1` design tokens, load `Poppins`, and configure GitHub Actions CI (`typecheck`, `lint`, `gitleaks`, `npm audit`).
2. **U02**: Create Supabase PostgreSQL schema (`categories`, `products`, `product_variants`, `orders`, `order_items`, `inquiries`, `profiles`), RLS policies, and Men/Women seed data.
3. **U03**: Build the responsive layout shell (Announcement Bar, sticky 66px Header with scroll fade, Mobile Navigation Drawer, Footer) and verify with `axe-core`.
