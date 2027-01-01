# GenZRides

A full-stack cab booking platform for Tamil Nadu, built as a MERN monorepo. It ships four connected experiences in one product: a **guest booking flow**, a **customer app**, a **driver portal** and an **admin dashboard** - wired together with live Socket.IO updates, Razorpay payments, PDF invoices, WhatsApp booking alerts and a multilingual (English / Tamil / Tanglish) AI ride assistant.

| | |
| --- | --- |
| **Live app** | https://genzrides.vercel.app |
| **API** | https://genzrides-backend.onrender.com (`GET /health`) |
| **Frontend** | React 19 + Vite 6 + Tailwind CSS 4 + Mantine 9 |
| **Backend** | Node.js + Express 5 + MongoDB (Mongoose) + Socket.IO + Redis (optional) |

---

## Features

### Booking and rides
- **Guest booking** without an account: pick route, vehicle and time, confirm, and track the request with a booking lookup.
- **Customer dashboard**: book a ride, follow the current ride live, view upcoming bookings and ride history, manage favourite locations and saved payments.
- **Fare engine**: vehicle-class tariffs, estimates for trips, and an AI fare helper.
- **Live location and dispatch**: Socket.IO channels for customers, drivers and bookings; driver assignment, instant bookings and driver status updates, with Redis pub/sub when a Redis instance is available.
- **Invoices**: downloadable PDF invoices generated with PDFKit.

### Payments and wallet
- **Razorpay** order creation, verification and signed webhooks.
- **Driver wallet**: earnings, withdrawals and transaction history.
- Admin revenue reporting.

### Driver portal
- Registration and login, document upload (Cloudinary), booking feed and customer requests, current ride controls, earnings, reviews and notifications.

### Admin dashboard
- Manage customers, drivers, vehicles, bookings and instant bookings.
- Approve or cancel bookings from WhatsApp action links (`/admin/booking-action/:action/:id`).
- Visitor analytics, withdrawals, review moderation, notifications and admin profile.

### Notifications and messaging
- **WhatsApp Cloud API**: new-booking alerts to the admin team with "View", "Verify & Approve" and "Cancel" buttons; inbound WhatsApp webhook with signature verification and idempotency.
- **Email alerts** through SMTP, Resend or Brevo (HTTPS APIs are used first on hosts that block outbound SMTP).
- **Web push** (VAPID) for browsers and in-app notifications.

### AI assistant
- Understands **English, Tamil and Tanglish** (including mixed messages and common spelling variations).
- Extracts pickup, drop, date/time, trip type and vehicle, answers from real fare and booking data, and asks only for missing details.
- Providers are tried in order (`AI_PROVIDER_ORDER`, e.g. Gemini, Groq, NVIDIA, Grok, OpenRouter); any configured key works and dead/rate-limited providers are skipped at runtime.

### Security and resilience
- JWT access + refresh tokens, role-based middleware, Zod and `express-validator` validation, input sanitisation, Helmet, CORS allow-list and request timeouts.
- Redis-backed rate limiting with an automatic in-memory fallback, and graceful shutdown of Socket.IO, HTTP, Redis and MongoDB.
- Optional services (Redis, web push, SMTP, WhatsApp, payments) are feature-flagged by their environment variables - the API boots without them.

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite 6, Tailwind CSS 4, Mantine 9, React Router 7, TanStack Query 5, Axios, Socket.IO client, Google Maps JS API, Recharts, ECharts, Swiper, Framer Motion, react-hook-form, react-hot-toast |
| Backend | Node.js 20+, Express 5, Mongoose 9, Socket.IO 4, ioredis, JWT, bcryptjs, Zod 4, Multer, Nodemailer, Razorpay, PDFKit, web-push |
| Data | MongoDB (replica set recommended for transactions), optional Redis |
| Testing | Jest 30 + Supertest + mongodb-memory-server (36 suites), Playwright E2E (`e2e/`) |
| Ops | Dockerfile + docker-compose (API + Redis), Render backend, Vercel frontend, GitHub Action pinging `/health` every 10 minutes to keep the free-tier API warm |

---

## Repository layout

```
GenZRides/
- Backend/                  Express API, Socket.IO server and Jest tests
  - src/
    - config/              db, redis, cloudinary, razorpay, transactions
    - controllers/         22 route controllers (auth, booking, dispatch, wallet, ...)
    - middleware/          auth, role, cache, security, upload, validation
    - models/              16 Mongoose models (User, DriverProfile, Booking, Payment, WalletTransaction, ...)
    - routes/              21 route modules mounted under /api/*
    - services/            business logic (fare, booking, AI assistant, WhatsApp, invoices, ...)
    - socket/              customer / driver / booking Socket.IO namespaces
    - validators/          request schemas
  - __tests__/             Jest + Supertest suites
- frontend/                 React SPA
  - public/                manifest, service worker, robots.txt, sitemap, OG images
  - scripts/               sitemap refresh (runs on prebuild)
  - src/
    - Pages/               guest, customer, driver, admin, auth and public pages (73 screens)
    - components/          shared UI, maps, charts, layout
    - Context/, hooks/, providers/, services/, utils/
- e2e/                     Playwright ride-flow and live-location specs
- .github/workflows/       keep-warm cron for the Render API
- .env.example             E2E test configuration
```

---

## Getting started

### Prerequisites

- Node.js **20+** and npm
- MongoDB (local, Atlas, or a replica set if you need multi-document transactions)
- Optional: Redis (rate limiting + Socket.IO adapter), Google Maps API key, Razorpay test keys, Cloudinary account, SMTP/Resend/Brevo key, WhatsApp Cloud API credentials, AI provider key

### 1. Backend

```bash
cd Backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
# fill in MONGO_URI, JWT secrets, CLIENT_URL ... (see the table below)
npm run dev                 # nodemon src/server.js -> http://localhost:5000
```

Health check: `GET http://localhost:5000/health`.

Only `MONGO_URI`, `JWT_SECRET` and `JWT_REFRESH_SECRET` are required to boot (short JWT secrets log a warning). Every other integration is optional: when its variables are empty it stays idle, and the AI assistant is only active once at least one provider key is set to a real value (replace the placeholder `OPENROUTER_API_KEY` from the example file).

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run dev                 # http://localhost:5173
```

`frontend/.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API base for the browser, default `http://localhost:5000/api` |
| `VITE_GA_MEASUREMENT_ID` | Optional Google Analytics 4 ID (cookie banner gates loading) |

### 3. Backend environment variables (key groups)

The complete, commented list lives in `Backend/.env.example`.

| Group | Variables |
| --- | --- |
| Core | `PORT` (5000), `NODE_ENV`, `MONGO_URI`, `CLIENT_URL` (comma-separated origins allowed) |
| Auth | `JWT_SECRET`, `JWT_EXPIRE`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRES` |
| Maps | `GOOGLE_MAPS_API_KEY` |
| Payments | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |
| Uploads | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` |
| Redis | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_TLS` (leave `REDIS_HOST` empty for in-memory fallback) |
| Email | `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `ADMIN_EMAIL`, `EMAIL_FROM`, `RESEND_API_KEY`, `BREVO_API_KEY` |
| WhatsApp | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET` |
| Push | `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` |
| AI assistant | `AI_PROVIDER_ORDER`, `GEMINI_API_KEY`, `GROQ_API_KEY`, `NVIDIA_API_KEY`, `XAI_API_KEY`, `OPENROUTER_API_KEY` (+ optional `*_MODEL` overrides) |

Generate strong secrets with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

### 4. Root (E2E only)

```bash
npm install                 # installs @playwright/test
copy .env.example .env      # provide dedicated test accounts (never personal ones)
npm run test:e2e            # all Playwright specs
npm run test:e2e:ride       # ride flow
npm run test:e2e:live       # live location
```

---

## Scripts

### Backend (`Backend/`)

| Script | Description |
| --- | --- |
| `npm run dev` | Start with nodemon (`src/server.js`) |
| `npm start` | Start in production mode |
| `npm test` | Jest suites with coverage (uses `mongodb-memory-server`; no live DB needed) |
| `npm run test:ci` | Same as above for CI |

### Frontend (`frontend/`)

| Script | Description |
| --- | --- |
| `npm run dev` | Vite dev server on port 5173 |
| `npm run build` | Refreshes the sitemap, then builds to `dist/` |
| `npm run preview` | Preview the production bundle |
| `npm run lint` | ESLint |

### Root

| Script | Description |
| --- | --- |
| `npm run test:e2e` | Playwright E2E against `E2E_BASE_URL` (defaults to the deployed site) |

---

## API overview

All routes are prefixed with `/api`:

| Prefix | Area |
| --- | --- |
| `/api/auth` | Registration, login, OTP verification, refresh, logout |
| `/api/bookings` | Guest and customer bookings, booking details, actions |
| `/api/vehicles` | Vehicle classes and pricing data |
| `/api/fares` | Fare estimation |
| `/api/drivers` | Driver profile, documents, status, bookings |
| `/api/dispatch` | Driver assignment and instant bookings |
| `/api/payments` | Razorpay orders, verification, wallet |
| `/api/users` | Profile, favourites, notifications |
| `/api/history` | Ride history |
| `/api/ratings`, `/api/reviews` | Rider and driver reviews |
| `/api/invoice` | PDF invoice generation |
| `/api/notifications` | In-app and web-push notifications |
| `/api/uploads`, `/api/driver-uploads` | Image and document uploads |
| `/api/maps` | Google Maps / Routes proxy |
| `/api/ai` | Multilingual ride assistant |
| `/api/admin` | Admin dashboard, approvals, analytics |
| `/api/webhooks` | Payment and WhatsApp webhooks (raw body, signature verified) |

---

## Docker

```bash
cd Backend
cp .env.example .env        # required - compose reads env_file
docker compose up --build   # API on :5000 + Redis on :6379
```

The image runs as a non-root user and includes a `HEALTHCHECK` against `/health`. Do not bake `.env` into the image - inject secrets at runtime.

---

## Deployment notes

- **Frontend -> Vercel** (`frontend/vercel.json`). Set `VITE_API_URL` to the public backend URL (for example `https://genzrides-backend.onrender.com/api`) and the backend's `CLIENT_URL` to the deployed frontend origin.
- **Backend -> Render / Docker** (`Backend/Dockerfile`, `Backend/docker-compose.yml`). Set `NODE_ENV=production` and provide every secret through the dashboard.
- **Keep-warm GitHub Action** (`.github/workflows/keep-warm.yml`) pings `GET /health` every 10 minutes so the free-tier Render instance does not cold-start for visitors. Set the repository variable `BACKEND_URL` if your API URL differs.
- **WhatsApp webhook**: point Meta's callback URL to `https://<backend>/api/webhooks/whatsapp` and set `WHATSAPP_VERIFY_TOKEN` / `WHATSAPP_APP_SECRET` to the same values configured in the Meta app dashboard.

---

## Author

**Rahul R** - MERN Stack Developer

- GitHub: [github.com/rahulrp17](https://github.com/rahulrp17)
- Email: [rahulrp4021@gmail.com](mailto:rahulrp4021@gmail.com)
- Portfolio: [rahul-uiux-dev.vercel.app](https://rahul-uiux-dev.vercel.app)
