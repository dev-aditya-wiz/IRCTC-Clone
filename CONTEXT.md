# IRCTC NextGen — Engineering & Design Context

## 1. Mission & Product Standards
**IRCTC NextGen** is a production-grade railway booking, live chart vacancy, connecting-route, PNR command, and station hospitality platform built on **Next.js 16 (App Router, TypeScript)**, **Tailwind CSS v4**, **PostgreSQL**, and **Redis**.

### Non-Negotiable Core Invariants
1. **Zero Dark Patterns & Clutter:** No banner ads, no nagging pop-ups, and zero pre-checked "basket sneaking" add-ons (`insurance_opted` always defaults to `false`).
2. **Zero Unexpected Logouts:** Silent JWT + `HttpOnly` rotating refresh tokens (`refresh_tokens` with `family_id` reuse detection) so sessions never expire mid-10:00 AM Tatkal checkout.
3. **Race-Condition-Free Tatkal Seat Locking:**
   - Redis user checkout gate (`SET NX EX 480`) prevents duplicate concurrent checkout tabs.
   - PostgreSQL `SELECT ... FOR UPDATE SKIP LOCKED` reserves exact berths with an 8-minute `lock_expires_at` hold.
   - Background expiry sweeper releases expired locks with a **30-second grace buffer** (`lock_expires_at + INTERVAL '30 seconds' < NOW()`).
4. **Idempotent Payment Webhooks:**
   - Signed server-to-server webhook handler deduplicated via `webhook_events (event_id PK)`.
   - Confirms PNR even if the browser tab closed mid-payment, or triggers an automatic idempotent refund (`REFUND_INITIATED`) if seats expired before capture.
5. **FIFO Waitlist Auto-Promotion:**
   - `waitlist_counters` issues immutable, monotonically increasing WL numbers (`WL #1`, `WL #2`, ...).
   - Atomic passenger cancellation (`POST /api/passengers/[id]/cancel`) releases the freed berth and immediately promotes the lowest active `wl_number` via `FOR UPDATE SKIP LOCKED`.

---

## 2. Dual-Theme Visual System (`data-theme="light" | "dark"`)
- **Typography:**
  - Display / Editorial Serif: `Playfair Display` (`--font-playfair`, `.font-display`) — luxury transit hero & editorial headings.
  - Body / UI Sans: `Inter` (`--font-inter`, `--font-sans`) — clean, high-density booking & schedule legibility.
  - Numeric / Telemetry Mono: `JetBrains Mono` (`--font-mono`) + `tabular-nums` (`.tabular-nums`) for PNRs, train numbers, timestamps, countdowns, and `₹` fares.
- **Light Mode ("NextGen Clean" — Default):**
  - Canvas `#FAF9F6` | Card `#FFFFFF` (`1px solid #E5E7EB`) | Primary Navy `#0F1E3D` | Action Blue `#2563EB`
  - Status Tokens: Emerald `#10B981` (Available/Confirmed/On Time) | Amber `#D97706` (Tatkal/RAC/Partial) | Rose `#DC2626` (Waitlist/Sold Out) | Terracotta `#D96B27` (Station Hub)
- **Dark Mode ("National Luxury Transit"):**
  - Canvas `#0B1120` | Card `rgba(19, 28, 49, 0.85)` with `backdrop-filter: blur(16px)` and `1px solid rgba(232, 193, 102, 0.20)` brushed gold borders
  - Brushed Gold `#E8C166` / Gold Gradient CTAs (`#F3D58D → #E8C166 → #D4A338`) across every page
- **Motion & Accessibility Rules:**
  - Emil Kowalski custom easings (`--ease-out`, `--ease-in-out`, `--ease-drawer`) for tactile popovers, berth chips, drawers, and mobile "Swipe to Pay".
  - Zero non-essential animation on high-frequency 10 AM Tatkal inputs.
  - GSAP for scroll reveals & pinned route timelines; `@designcodeio/threeui` / Three.js for one lightweight desktop hero atmospheric horizon shader (disabled on mobile/low-power).
  - Full `prefers-reduced-motion: reduce` support and `:focus-visible` keyboard focus rings.

---

## 3. Directory & File Map (`./irctc-app/`)
```text
src/
├── app/
│   ├── api/
│   │   ├── assistant/        # Stage 8: Interactive IRCTC AI Assistant chat + rail-intent & optional Gemini engine
│   │   ├── auth/             # Stage 1: Silent JWT + HttpOnly rotating refresh tokens
│   │   ├── bookings/         # Stage 3: Tatkal lock (Redis NX + PG SKIP LOCKED), telemetry & checkout sim
│   │   ├── passengers/       # Stage 3: Atomic cancellation + FIFO waitlist auto-promotion
│   │   ├── routes/connecting/# Stage 5: Intersecting train_stops 1-stop planner (45–180m buffer)
│   │   ├── station-hub/      # Stage 7: Instant lounge/retiring/cloakroom PNR booking API
│   │   ├── trains/search/    # Stage 2: PostgreSQL + Redis cached train & 7-day matrix API
│   │   └── webhooks/payment/ # Stage 3: HMAC-verified idempotent webhook & auto-refund
│   ├── globals.css           # Stage 0 + Stage 8 dual-theme tokens, easings, mobile-native & reduced-motion rules
│   ├── layout.tsx            # Inter + Playfair Display + JetBrains Mono + PWA Viewport + AiAssistant + MobileBottomNav
│   ├── page.tsx              # Stage 1 & 8: Responsive Home (Desktop Hero + Mobile PWA Home)
│   ├── search/page.tsx       # Stage 2: Search & 7-Day Matrix (/search)
│   ├── booking/page.tsx      # Stage 3 & 8: 1-Click Tatkal Booking + Mobile Swipe-to-Pay (/booking)
│   ├── vacancy/page.tsx      # Stage 4: Live Chart Vacancy Explorer (/vacancy)
│   ├── connecting-routes/    # Stage 5: Smart 1-Stop Connecting Routes
│   ├── pass/[pnr]/           # Stage 8: Mobile Digital Boarding Pass + Offline QR & Share
│   ├── pnr-command/[pnr]/    # Stage 6: Smart PNR Command Center
│   ├── station-hub/          # Stage 7: IRCTC Station Hub
│   └── mobile-demo/          # Stage 8: Mobile PWA Showcase
├── components/
│   ├── assistant/            # Stage 8: Vaul AiAssistantSheet + Web Speech API voice input + action cards
│   ├── booking/              # Stage 3: CoachBerthSelector, TelemetryDrawer, AddPassengerModal, GoldenHourWindowBanner
│   ├── connecting/           # Stage 5: VisualRouteMap (SVG India map), RecommendedJourneyCard, SmartAnalyticsSidebar
│   ├── mobile/               # Stage 8: MobileHomeView, MobileBottomNav, MobileTatkalCheckout, SwipeToPaySlider
│   ├── pnr/                  # Stage 6: CoachPositionWayfinding, ECateringSection, FoodIllustrations, BoardingPassModal
│   ├── station-hub/          # Stage 7: StationConcourseIllustration, StationServiceIcon, InstantReserveModal, MyBookingsModal
│   ├── vacancy/              # Stage 4: CoachBerthMap (72-berth horizontal map, List/Bay views) & BerthPopover
│   └── IrctcLogo.tsx         # Scalable SVG emblem (Navy+Amber light / Gold dark)
├── context/
│   ├── AiAssistantContext.tsx# Stage 8: Global Vaul AI Assistant sheet state
│   ├── AuthContext.tsx       # Stage 1: Silent JWT & rotating refresh token context
│   └── ThemeContext.tsx      # Dual-theme state synced to data-theme & .dark
├── lib/
│   ├── assistant-types.ts    # Stage 8: Typed AI Assistant messages & rich action cards
│   ├── db.ts                 # PostgreSQL connection pool
│   ├── redis.ts              # Redis client + NX checkout gate + safe fallback
│   ├── tatkal-engine.ts      # Stage 3 & 8: Race-condition-free Tatkal lock, webhook, FIFO WL & audit summary engine
│   ├── types.ts              # Shared domain TypeScript interfaces
│   ├── connecting-routes-data.ts # Stage 5: Typed 1-stop connecting route plans, hub coordinates & amenities
│   ├── pnr-command-data.ts   # Stage 6 & 8: PNR command details, live timeline stops, rake schematic, Surat E-Catering & .ics pass
│   ├── station-hub-data.ts   # Stage 7: Station Hub stations, lounges, retiring rooms, cloakroom & fare calculator
│   └── vacancy-data.ts       # Stage 4: Deterministic segment vacancy & 9-bay 72-berth generator
└── sql/
    ├── schema.sql            # Full PostgreSQL DDL (locks, webhooks, WL counters)
    └── seed.ts               # Idempotent TypeScript seed script

tests/
└── tatkal_load_test.js       # Stage 8: k6 200-VU Tatkal concurrency, 10% duplicate webhook & 3-cancel FIFO test
```

---

## 4. Stage Plan & Progress
- [x] **Stage 0:** Design Plan, `CONTEXT.md`, Dual-Theme Tokens, `schema.sql`, `seed.ts`
- [x] **Stage 1:** Silent JWT + Refresh Token Auth, Home (`/`) Dual-Theme Hero + Floating Multi-Tab Search + `⌘K` Natural-Language Finder
- [x] **Stage 2:** Train Search & 7-Day Matrix (`/search`) + API (`/api/trains/search`)
- [x] **Stage 3:** 1-Click Tatkal Engine (`/booking`) + Redis/PG Locks + Idempotent Webhook + Live Lock/FIFO Telemetry Drawer
- [x] **Stage 4:** Live Chart Vacancy Explorer (`/vacancy`) 72-Berth SVG Map
- [x] **Stage 5:** Smart 1-Stop Connecting Routes (`/connecting-routes`) Single-PNR Booking
- [x] **Stage 6:** Smart PNR Command Center (`/pnr-command/[pnr]`) + FIFO Cancellation + E-Catering + Offline QR & `.ics` Pass
- [x] **Stage 7:** IRCTC Station Hub (`/station-hub`) Lounge/Retiring/Cloakroom Booking
- [x] **Stage 8:** Mobile PWA Views + Interactive IRCTC AI Chatbot (`vaul` + Web Speech API + `/api/assistant/chat`) + Digital Boarding Pass (`/pass/[pnr]`) + `SwipeToPaySlider` + `k6` Tatkal Concurrency Load Test (`tests/tatkal_load_test.js`) + Impeccable Final Audit

### Approved Upgrades
- [x] **Upgrade 1:** `⌘K` Natural-Language Finder (`src/components/ui/CommandFinder.tsx`)
- [x] **Upgrade 2:** Live FIFO/Lock Telemetry Drawer (Stage 3 & 6)
- [x] **Upgrade 3:** Offline QR + `.ics` Boarding Pass (Stage 6 & 8)
