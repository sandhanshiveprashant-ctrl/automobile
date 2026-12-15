# Garage Service & Vehicle E-Commerce Platform

Full production-style **MERN** layout (MongoDB · Express · React · Node.js, JavaScript ES Modules).
One repository holds two apps that share one database and one auth system:

- `server/` — Node + Express REST API (layered: models → controllers → services → routes)
- `client/` — React SPA (Vite + Redux Toolkit)

Two product domains live as parallel feature slices:

| Domain | Flow | API | UI |
| --- | --- | --- | --- |
| **Vehicle store** (e-commerce) | Vehicle → Cart → Order → Payment | `vehicle.controller.js`, `cart/order/payment` | `client/src/pages/shop/` |
| **Garage services** (bookings) | Service → Booking → ServiceRecord | `booking.service.js` (slot logic) | `client/src/pages/garage/` |

Both sides share the same `User` model, `Review` model and a single admin dashboard.

## Roles

| Role | Can do |
| --- | --- |
| `customer` | shop vehicles, book service appointments, review, view own orders/bookings |
| `mechanic` | see assigned bookings, update service status, complete service records |
| `admin` | full dashboard — inventory, orders, bookings, users, staff assignment |

Role checks live in `server/src/middleware/role.middleware.js` (API) and
`client/src/routes/AdminRoute.jsx` (UI).

## Top-level layout

```
vehicle-garage-platform/
├── server/                # Node + Express (ESM) backend  →  REST API
├── client/                # React frontend (Vite, ESM)    →  UI / SPA
├── .gitignore
├── docker-compose.yml     # optional: mongo + server + client in one stack
└── README.md
```

See `server/src/` and `client/src/` for the full layered structure (models, controllers,
routes, middleware, services, validators, utils on the API; api/, app/ store + slices,
components, pages, layouts, routes, hooks, context, utils, assets on the client).

## Quick start (local)

Prerequisites: Node.js ≥ 18, MongoDB running locally (or Atlas URI).

```bash
# 1. API
cd server
npm install
cp .env.example .env      # then fill in MONGO_URI, JWT_SECRET, ...
npm run dev               # http://localhost:5000

# 2. Client (new terminal)
cd client
npm install
npm run dev               # http://localhost:5173  (proxies /api → :5000)
```

Or with Docker: `docker compose up` → client on :5173, API on :5000, Mongo on :27017.

## Environment variables (`server/.env`)

| Key | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | JWT signing secret |
| `JWT_EXPIRES_IN` | token lifetime (default `7d`) |
| `CLIENT_URL` | CORS / payment redirect target |
| `STRIPE_KEY` | Stripe secret key (payments) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signature secret |
| `CLOUDINARY_*` | image / media storage |
| `SMTP_*`, `MAIL_FROM` | transactional email (nodemailer) |

## API surface (mounted under `/api`)

```
/api/auth            register · login · logout · me
/api/users           profile · admin user management
/api/vehicles        store CRUD + search / filter        (+ /brands, /categories)
/api/cart            customer cart
/api/orders          purchase orders
/api/payments        checkout sessions · Stripe webhook
/api/services        garage service catalog
/api/bookings        appointments (+ /slots availability)
/api/mechanics       staff assignment / schedule
/api/reviews         ratings for vehicles & services
/api/notifications   in-app notifications
/api/admin           dashboard stats
```

## Scripts

| Where | Command | What |
| --- | --- | --- |
| `server/` | `npm run dev` | nodemon API |
| `server/` | `npm start` | production API |
| `client/` | `npm run dev` | Vite dev server |
| `client/` | `npm run build` | production build |
| `client/` | `npm run preview` | preview the build |
