# Agency Engineering & Architecture Standard

> **Who this document is for:** Every developer and AI coding agent working on our agency projects.  
> **Rule:** Follow this standard by default on every new full-stack web project unless a client contract explicitly requires a different stack. Handing this file to a new engineer or AI agent should be enough to build a consistent, production-grade system without verbal hand-holding.

---

## 1. Core Agency Philosophy

1. **Simplicity First (Zero Bloat):**
   - Complex business workflows must look simple to non-technical users, staff, and customers.
   - Use plain labels, clear visual hierarchy, minimal buttons, and obvious next actions.
   - Never add unnecessary abstractions, heavy UI frameworks, or extra libraries when clean React + CSS + small focused utilities do the job faster.
2. **One Shared Backend, Multiple Purpose-Built Frontends:**
   - Keep **one backend** and **one database** as the single source of truth.
   - Split distinct user experiences into clean, lightweight frontend apps inside one monorepo:
     ```text
     project-root/
     ├── frontend/       # Public customer-facing web app (SEO + fast mobile UX)
     ├── admin/          # Internal staff / operations / management dashboard
     ├── portal/         # (Optional) Specialized client app (e.g., QR kiosk, rider app, partner portal)
     └── backend/        # Shared Express API, MongoDB models, Socket.io, business services
     ```
3. **Strict Separation of Responsibilities:**
   - Every layer has **one job**. No mixed concerns, no API calls inside Redux, no business logic inside Express route files, no raw database queries inside controllers.
4. **Native-App Smoothness on Mobile & Desktop:**
   - Every app must feel instant, crisp, and lag-free on both desktop and mobile phones (`390×844` with zero horizontal overflow).

---

## 2. Official Approved Tech Stack & Packages

Use **ES Modules (`"type": "module"`)** across every frontend and backend package.

### Frontend & Admin Stack
| Concern | Standard Package | Notes |
|---|---|---|
| Framework & Build | `react` (19+), `react-dom`, `vite` | Fast HMR, lean production bundles |
| Routing | `react-router-dom` (v7+) | Lazy routes + `Suspense` on public apps; `ProtectRoutes` wrapper on admin |
| State Store | `@reduxjs/toolkit`, `react-redux` | **State storage ONLY** — never call APIs inside Redux |
| HTTP Client | `axios` | Single shared instance with `withCredentials: true` |
| Icons | `lucide-react` | Consistent, lightweight SVG icons |
| Motion / Smoothness | `motion` | Subtle micro-animations, drawers, modals, list transitions |
| Real-Time (Admin / Live Apps) | `socket.io-client` | Instant live updates with REST refresh fallback |
| Styling | Vanilla Modular CSS (co-located `.css` per component/page) | Zero CSS bloat, full mobile/desktop control, fast render |
| Linting | `eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | Must pass `npm run lint` with zero errors before deploy |
| Optional Utilities (only when needed) | `qrcode`, `jsqr` | QR generation & decoding when project requires QR workflows |

### Backend Stack
| Concern | Standard Package | Notes |
|---|---|---|
| Runtime & Server | Node.js (LTS), `express` (v5+) | REST API + HTTP server |
| Database & ODM | MongoDB + `mongoose` | Single shared database, indexed schemas |
| Validation | `zod` | Strict request body validation middleware (`validateBody`) |
| Authentication | `jsonwebtoken`, `cookie-parser` | Signed JWT stored in **`HttpOnly` cookies** |
| Real-Time | `socket.io` | Authenticated admin rooms + isolated public namespaces |
| Media Upload | `multer` (RAM memoryStorage) + `cloudinary` | Zero-disk upload pipeline + CDN auto-WebP optimization |
| Email Notifications | `nodemailer` | Non-blocking transactional alerts |
| CORS & Env | `cors`, `dotenv` | Strict `.env` origin allowlist + boot-time env validator |
| Dev Runner | `nodemon` | Local auto-reload (`npm run dev`) |

---

## 3. Frontend & Admin Architecture Standard

### 3.1 Standard Folder Structure (`frontend/src/` & `admin/src/`)

Every frontend app follows this exact directory structure:

```text
src/
├── api/            # Axios instance + thin endpoint functions (pure HTTP only)
│   ├── axiosInstance.js   # (or api.js in admin)
│   ├── authApi.js
│   ├── productApi.js
│   └── orderApi.js
├── assets/         # Static images, logos, notification sounds
├── components/     # Reusable UI building blocks (each in its own folder with .jsx + .css)
│   ├── Navbar/
│   ├── Modal/
│   ├── Skeleton/
│   └── Toast/
├── hooks/          # ALL API calls, loading/error handling, Redux dispatches, Socket listeners
│   ├── useAuth.js
│   ├── useProducts.js
│   └── useOrders.js
├── layouts/        # Persistent app shells (e.g., DashboardLayout with Sidebar + BottomNav + <Outlet />)
├── pages/          # Route-level screens (each in its own folder with .jsx + .css)
├── redux/          # Store.js + pure synchronous slices (NO thunks, NO API calls)
│   ├── Store.js
│   ├── authSlice.js
│   └── productSlice.js
├── routes/         # AppRoutes.jsx (all routes, lazy imports, redirects, guards)
├── utils/          # Pure helpers (formatters, ProtectRoutes, sound/print/WhatsApp builders)
├── App.jsx         # Minimal root composition (Router, Providers, Global Toasts)
├── App.css
├── index.css       # Global tokens, reset, typography, smooth scroll
└── main.jsx        # ReactDOM root + Redux <Provider> + <BrowserRouter>
```

---

### 3.2 The Golden 4-Layer Data Flow Rule (Strict)

```text
UI (Page / Component)  ──►  Custom Hook (hooks/)  ──►  API Layer (api/)  ──►  Backend
         ▲                           │
         └──── Redux Selector ◄──────┴──► dispatch(syncReducer) ──► Redux Slice (redux/)
```

#### Layer 1: `api/` — Axios Instance & Thin Endpoint Functions
- Configure **one** Axios instance with:
  - `withCredentials: true` (automatically sends `HttpOnly` auth cookies)
  - `timeout: 15000`
  - **LAN Host Auto-Resolver**: if `VITE_BACKEND_URL` points to `localhost` while testing on a phone over local Wi-Fi (`192.168.x.x`), automatically swap `localhost` with `window.location.hostname` so mobile testing works seamlessly.
  - **FormData Interceptor**: if `config.data instanceof FormData`, delete `Content-Type` so the browser sets the exact multipart boundary.
- Endpoint files only wrap `api.get/post/put/patch/delete` — no `try/catch`, no Redux, no UI logic.

```js
// src/api/axiosInstance.js
import axios from 'axios';

function resolveBackendUrl() {
  const envUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:9000/api';
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (
      host &&
      host !== 'localhost' &&
      host !== '127.0.0.1' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(envUrl)
    ) {
      return envUrl.replace(/\/\/(localhost|127\.0\.0\.1)/i, `//${host}`);
    }
  }
  return envUrl;
}

const api = axios.create({
  baseURL: resolveBackendUrl(),
  withCredentials: true,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    config.headers.delete('Content-Type');
  }
  return config;
});

export default api;
```

#### Layer 2: `redux/` — Pure State Storage ONLY
- **Hard Rule:** Redux is used **exclusively** for storing and updating client state (data arrays, selected filters, `loading`, `error`, `hasFetched`, auth user, cart).
- **Forbidden inside `redux/`:** No `axios`, no `fetch`, no `createAsyncThunk`, no side effects.
- Every data slice exposes clean, predictable synchronous reducers (`setLoading`, `setError`, `setItems`, `addItem`, `updateItem`, `removeItem`).

```js
// src/redux/productSlice.js
import { createSlice } from '@reduxjs/toolkit';

const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], loading: false, error: null, hasFetched: false },
  reducers: {
    setLoading: (state, action) => { state.loading = action.payload; },
    setError: (state, action) => { state.error = action.payload; state.loading = false; },
    setItems: (state, action) => {
      state.items = action.payload || [];
      state.hasFetched = true;
      state.loading = false;
      state.error = null;
    },
  },
});

export const { setLoading, setError, setItems } = productSlice.actions;
export default productSlice.reducer;
```

#### Layer 3: `hooks/` — API Orchestration & Business State Logic
- **All API calls happen inside custom hooks** (`useProducts.js`, `useOrders.js`, `useAuth.js`).
- Responsibilities of a hook:
  1. Read cached state from Redux via `useSelector`.
  2. Call `api/` functions (use `Promise.all` when fetching independent resources in parallel).
  3. Dispatch Redux synchronous reducers (`setLoading`, `setItems`, `setError`).
  4. Prevent duplicate network requests using the `hasFetched` flag on mount.
  5. Handle Socket.io live updates and return a clean `{ data, loading, error, actions }` object to the Page.

```js
// src/hooks/useProducts.js
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getProductsApi } from '../api/productApi';
import { setLoading, setError, setItems } from '../redux/productSlice';

export function useProducts() {
  const dispatch = useDispatch();
  const { items, loading, error, hasFetched } = useSelector((s) => s.products);

  const fetchProducts = async () => {
    try {
      dispatch(setLoading(true));
      dispatch(setError(null));
      const res = await getProductsApi();
      dispatch(setItems(res.data?.data || []));
    } catch (err) {
      dispatch(setError(err.response?.data?.message || 'Unable to load items.'));
    }
  };

  useEffect(() => {
    if (!hasFetched && !loading) fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasFetched]);

  return { items, loading, error, refetch: fetchProducts };
}
```

#### Layer 4: `pages/`, `components/`, `routes/`, `utils/`
- **Pages** stay thin and readable: call hooks, render components, handle modal open/close state.
- **Routing (`routes/AppRoutes.jsx`):**
  - Public apps: eager-load `Home`, lazy-load secondary routes (`React.lazy` + `<Suspense fallback={<PageRouteSkeleton />}>`), include a `<ScrollToTop />` helper and a clean `*` 404 route.
  - Admin apps: wrap all authenticated routes inside `<ProtectRoutes><DashboardLayout /></ProtectRoutes>`.
- **Utils (`utils/`):** Pure, framework-free functions only (currency/date formatters, phone/WhatsApp URL builders, receipt/print helpers, sound player).

---

### 3.3 Smoothness, Performance & Mobile-App UX Standard

Every frontend and admin panel must implement these UX rules:

1. **Skeleton Loading (Never Blank Screens):** Show shaped skeleton placeholders (`PageRouteSkeleton`, `PageSkeleton`) matching the exact card/table layout so there is zero jarring layout jump.
2. **Parallel Fetching + Redux Cache (`hasFetched`):** Load independent endpoints simultaneously with `Promise.all` and avoid redundant refetches when switching tabs or navigating back.
3. **Instant Image Preview (`URL.createObjectURL`):** When selecting an image to upload, preview it immediately in the browser before submitting `FormData`.
4. **Zero Layout Shift (CLS):** Always reserve explicit `aspect-ratio` or fixed dimensions on image containers (`object-fit: cover`) and lazy-load below-the-fold images (`loading="lazy"`).
5. **Subtle GPU-Friendly Motion:** Animate only `transform` and `opacity` (using `motion` or CSS `cubic-bezier(0.22, 1, 0.36, 1)`). Keep transitions snappy (`150ms–240ms`).
6. **Native-App Mobile Responsiveness (`≤ 767px`):**
   - Add `viewport-fit=cover`, `theme-color`, and `mobile-web-app-capable` meta tags in `index.html`.
   - Scope mobile app overrides strictly inside `@media (max-width: 767px)` so desktop layouts (`> 768px`) stay completely untouched.
   - Use **fixed thumb-reach bottom navigation** (with safe-area padding `env(safe-area-inset-bottom)`), compact single-row top bars, **2-column side-by-side KPI/card grids**, horizontally scrollable filter chips, and **slide-up bottom-sheet modals** on mobile.
   - Zero horizontal page overflow (`document.documentElement.scrollWidth === window.innerWidth`) at `390×844` on every screen.

---

## 4. Backend Architecture Standard (Node.js + Express + MongoDB)

### 4.1 Standard Folder Structure (`backend/`)

```text
backend/
├── config/          # Third-party & infra setup: db.js, cloudinary.js, socket.js, mailer.js
├── controllers/     # Thin HTTP adapters (extract req params/body/file, call service, send JSON)
├── middlewares/     # auth.middleware.js, validator.middleware.js, rateLimit.middleware.js, upload.middleware.js
├── models/          # Mongoose schemas & indexes (one file per domain entity)
├── routes/          # Express routers wiring middlewares -> controllers
├── services/        # ALL business logic, DB queries, transactions, Socket/Email triggers
├── utils/           # Pure helpers: cloudinary.util.js, auth/crypto helpers, formatting utils
├── validators/      # Zod validation schemas (one file per domain entity)
├── .env             # NEVER committed to Git
└── index.js         # App bootstrap, security headers, CORS, routes, error handler, Socket.io
```

---

### 4.2 Strict Request Lifecycle & API Response Contract

Every API request flows through this exact pipeline:

```text
HTTP Request
  └──► Security Headers + CORS + JSON Limit (1mb) + Cookie Parser
        └──► Route (routes/*.routes.js)
              ├──► Rate Limiter (if sensitive / public write endpoint)
              ├──► Auth Middleware (if protected route)
              ├──► Upload Middleware (if multipart image)
              ├──► Zod Validator — validateBody(schema)
              └──► Controller (controllers/*.controllers.js)
                    └──► Service (services/*.services.js) ──► MongoDB / Cloudinary / Socket.io
                          └──► Standard JSON Response
```

#### Standard JSON Response Format (Mandatory on Every Endpoint)
```json
// Success
{
  "success": true,
  "message": "Resource created successfully",
  "data": { ... }
}

// Error
{
  "success": false,
  "message": "Clear human-readable error message",
  "errors": { "fieldName": ["Optional Zod field errors"] }
}
```
- **Controllers** never contain raw business logic or complex Mongoose pipelines; they call a **Service** and return `res.status(code).json(...)`.
- **Services** own all business rules, data integrity checks, database reads/writes, and side effects (Socket.io emits, non-blocking emails).

---

### 4.3 Backend Security Standard (Non-Negotiable)

Every backend must ship with all 8 security layers enabled from Day 1:

1. **HttpOnly Cookie JWT Authentication (`middlewares/auth.middleware.js`):**
   - Issue signed JWTs in `HttpOnly`, `SameSite`, `Secure` (in production) cookies — never expose admin tokens in `localStorage`.
   - Verify signature **and** explicit `role` (`decoded.role === 'admin'`) on both HTTP routes and Socket.io handshakes.
2. **Strict CORS Allowlist (`index.js`):**
   - Build `allowedOrigins` strictly from `.env` (`FRONTEND_URL`, `ADMIN_URL`, etc.), auto-expanding `www.` and non-`www.` variants.
   - Allow `localhost` and private LAN IPs (`192.168.x.x`, `10.x.x.x`) **only** when `NODE_ENV !== 'production'`.
3. **Hardened Express & Security Headers (`index.js`):**
   - `app.disable('x-powered-by')`
   - `app.set('trust proxy', 1)` (accurate `req.ip` and HTTPS detection behind Nginx)
   - Set `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`
   - Cap request payloads: `express.json({ limit: '1mb' })`, `express.urlencoded({ extended: true, limit: '1mb' })`
4. **Strict Zod Schema Validation (`middlewares/validator.middleware.js`):**
   - Validate all `POST`/`PUT`/`PATCH` payloads with `schema.safeParse(req.body)` and overwrite `req.body = result.data` so unexpected/injected fields are automatically stripped.
5. **Isolated Sliding-Window Rate Limiting (`middlewares/rateLimit.middleware.js`):**
   - Protect login, OTP/PIN verification, and public write endpoints with dedicated rate limiters (`loginRateLimiter`, `orderRateLimiter`, `pinRateLimiter`) so brute-force or spam on one endpoint never locks out another.
   - Clean expired IP records periodically with `.unref()` so timers never block graceful shutdown.
6. **Boot-Time Environment Guard (`validateRequiredEnv()`):**
   - Check required keys (`MONGO_URI`, `JWT_SECRET_KEY`, etc.) on startup and `process.exit(1)` immediately if any are missing.
   - Always `await connectDB()` **before** `server.listen()`.
7. **Global Production-Safe Error Handler:**
   - Catch malformed JSON, CORS rejections, Multer errors, and unhandled exceptions in one global Express error middleware.
   - Never leak stack traces or internal DB errors to clients when `NODE_ENV === 'production'`.
8. **Non-Blocking Background Side Effects:**
   - Email notifications (`nodemailer`) and external webhooks must never block or crash the primary user request — wrap in `try/catch` and log failures cleanly.

---

### 4.4 Media Upload Standard (Zero-Disk RAM → Cloudinary CDN)

Never save uploaded images onto the VPS hard drive. Use this exact 3-file pipeline:

1. **Multer Memory Storage (`middlewares/upload.middleware.js`):**
   - `multer.memoryStorage()` holds the file in RAM (`req.file.buffer`).
   - Enforce a strict MIME allowlist (`jpeg`, `jpg`, `png`, `webp`, `avif`, `heic`) and `5 MB` max file size.
2. **Direct Stream Upload (`utils/cloudinary.util.js`):**
   - Pipe `req.file.buffer` into `cloudinary.uploader.upload_stream` with:
     - Organized folder per resource (`<project-slug>/categories`, `<project-slug>/products`, etc.)
     - `transformation: [{ quality: 'auto', fetch_format: 'auto' }]` (automatic compression & WebP/AVIF delivery).
3. **Two-Field Schema + Auto-Cleanup:**
   - Always store **both** `{ url, publicId }` in MongoDB:
     ```js
     image: {
       url: { type: String, required: true },
       publicId: { type: String, required: true },
     }
     ```
   - On **Update (new photo)** or **Delete**, call `deleteFromCloudinary(existing.image.publicId)` so cloud storage never accumulates orphaned files.

---

### 4.5 Real-Time Standard (`config/socket.js`)

- Attach `socket.io` to the same HTTP server (`http.createServer(app)`) using the exact same CORS allowlist.
- **Admin Namespace (`/`):** Authenticate via the `HttpOnly` JWT cookie parsed from `socket.handshake.headers.cookie`, verify role, and join `admin-room`.
- **Public Read-Only Namespaces (when needed):** Isolate public clients into dedicated namespaces/rooms (e.g., `/live`, `room:<id>`) and validate room IDs (`ObjectId` regex) before joining.
- Always keep a **manual Refresh fallback** on the frontend in case a mobile network temporarily drops WebSockets.

---

## 5. SEO, Deployment & Production Standard

### 5.1 Public Website SEO Baseline
- Dynamic `<SeoHead />` component updating `<title>`, meta description, canonical URL, Open Graph tags, and JSON-LD structured data per route.
- Static fallback JSON-LD + `<noscript>` content in `index.html`.
- Dynamic `/sitemap.xml` and strict `robots.txt` blocking `/admin`, `/checkout`, `/profile`, and private routes.
- Permanent `301` redirect from `www.domain.com` → `domain.com` (or vice versa) in Nginx to prevent duplicate indexing.

### 5.2 VPS Production Architecture (PM2 + Nginx + Certbot)
- **Backend API (`api.domain.com`):** Managed by **PM2** (`pm2 start index.js --name <project>-backend`), reverse-proxied by Nginx with WebSocket upgrade headers for Socket.io.
- **Frontend Apps (`domain.com`, `admin.domain.com`, etc.):** Built with `npm run build` and served directly as static `dist/` files by **Nginx** with `try_files $uri $uri/ /index.html;` for SPA routing and HTTPS via **Certbot**.
- **Isolation Rule on Shared VPS:** When updating a project on a VPS hosting multiple projects, **only** pull/build inside that project's directory (`/var/www/<project>`) and reload its specific PM2 process + `nginx -t && systemctl reload nginx`. Never touch unrelated projects.

---

## 6. Pre-Merge & Pre-Deploy Checklist (Mandatory for Every Engineer & AI Agent)

Before committing or deploying any feature:
- [ ] **Architecture check:** No API calls inside `redux/`; all API calls live in `hooks/` calling `api/`; backend routes use `validator` → `controller` → `service`.
- [ ] **Security check:** No `.env`, credentials, or private keys staged in `git status`; new write endpoints have Zod validation + rate limiting + auth where required.
- [ ] **Media check:** Any image field stores `{ url, publicId }` and deletes old Cloudinary assets on replace/delete.
- [ ] **Code quality:** `npm run lint` and `npm run build` pass with **zero errors** across every modified app.
- [ ] **Responsive verification:** Verified on both **Mobile (`390×844`)** and **Desktop (`1366×860`)** with zero horizontal overflow (`scrollWidth === innerWidth`) and no clipped buttons or modals.
- [ ] **Live smoke test:** After VPS deploy, verify `HTTP 200` on public site, admin panel, and `/health` API endpoint.

---

## 7. Quick-Start Rule Block for AI Coding Agents

> When starting a new project for this agency, paste or reference this file and follow these non-negotiables:
> 1. Scaffold the exact monorepo layout (`frontend/`, `admin/`, `backend/`) using React + Vite + Redux Toolkit + Axios + Lucide + Motion + Express + Mongoose + Zod + Socket.io + Multer/Cloudinary.
> 2. Keep **Redux strictly for state storage** (synchronous reducers only) and put **all API calls inside `hooks/`** using `api/` endpoint wrappers.
> 3. Keep **Express routes thin**: `Route → RateLimit → Auth → Upload → Zod validateBody → Controller → Service`.
> 4. Authenticate via **`HttpOnly` JWT cookies**, upload images via **Multer RAM → Cloudinary stream (`{ url, publicId }`)**, and build **mobile-first, native-app smooth UIs** without bloating the codebase.
