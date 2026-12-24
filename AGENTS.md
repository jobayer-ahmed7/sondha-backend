# AGENTS.md — SondhaStore Backend (`sondha-backend`)

> **Agent Context:** Architecture, schemas, API contracts, and sequential build checklist for the **SondhaStore Backend** (single-seller Saree E-Commerce REST API). Follow phases sequentially with atomic, meaningful Git commits.

---

## 1. Tech Stack & Project Structure

- **Runtime & Language:** Node.js, TypeScript (`src/server.ts`, `tsx watch` in dev, `tsc` → `dist/server.js` in prod)
- **Framework & DB:** Express 5 (`express`), Mongoose (`mongoose` / MongoDB Atlas)
- **Auth & Security:** `jsonwebtoken`, `bcryptjs`, `google-auth-library`, `cors` (configured for `CLIENT_URL`)
- **Validation:** `zod` (v4) for all request body/query/param validation
- **Payment Gateway:** SSLCommerz (Sandbox Mode) with mandatory server-side verification
- **Folder Structure:** Module-based under `src/app/modules/{auth,user,saree,order,stats}/`, central router in `src/app/routes/index.ts`, shared middlewares in `src/app/middlewares/` (including `validateRequest.ts`, `verifyToken.ts`, `verifyAdmin.ts`, and `verifySuperAdmin.ts`), type augmentations in `src/app/interface/index.d.ts`, and helpers in `src/app/utils/` (including `jwt.ts`)

---

## 2. Environment Variables (`.env`)

Never hardcode secrets. Required variables:
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (optional, defaults to `'7d'`)
- `PAYMENT_SECRET` (SSLCommerz store credentials)
- `GOOGLE_CLIENT_ID`
- `CLIENT_URL` (Frontend origin for CORS, e.g. `http://localhost:3000` / Vercel URL)

---

## 3. Database Schemas (Mongoose)

All 3 schemas use `timestamps: true` (`createdAt`, `updatedAt`) and live under `src/app/modules/{user,saree,order}/` (`*.interface.ts` + `*.model.ts`).

1. **`User`** (`src/app/modules/user/`)
   - `name`: String (required, trimmed)
   - `email`: String (required, unique, lowercase, trimmed)
   - `password`: String (hashed with `bcryptjs` in `pre('save')` hook, `select: false`, required only when `authProvider === 'local'`)
   - `authProvider`: Enum `['local', 'google']` (default: `'local'`)
   - `role`: Enum `['user', 'admin', 'super_admin']` (default: `'user'`)
   - `avatarUrl`: String (optional)
   - `isBlocked`: Boolean (default: `false`)
   - `timestamps`: `true` (`createdAt`, `updatedAt`)

2. **`Saree`** (`src/app/modules/saree/`)
   - `title`: String (required, trimmed)
   - `category`: String (required, trimmed, free-form)
   - `fabric`: String (required, trimmed, free-form)
   - `color`: String (required, trimmed)
   - `price`: Number (required, min: `0`)
   - `stock`: Number (required, min: `0`)
   - `imageUrl`: String (required, single image)
   - `description`: String (required)
   - `timestamps`: `true` (`createdAt`, `updatedAt`)
   - Indexes: `category`, `fabric`, `price`, `createdAt`, plus text index on `title` & `description`

3. **`Order`** (`src/app/modules/order/`)
   - `userId`: ObjectId (ref: `User`, required)
   - `items`: Array of `{ sareeId, title, price, quantity, imageUrl }` (`_id: false`)
   - `totalAmount`: Number (required, min: `0`)
   - `paymentStatus`: Enum `['unpaid', 'paid', 'failed']` (default: `'unpaid'`)
   - `transactionId`: String (optional, `unique` + `sparse` index)
   - `orderStatus`: Enum `['Pending', 'Paid', 'Approved', 'Completed', 'Cancelled']` (default: `'Pending'`)
   - `shippingAddress`: Object `{ fullName, phone, street, city }` (`_id: false`, required)
   - `timestamps`: `true` (`createdAt`, `updatedAt`)

---

## 4. Middleware & NextAuth Integration Contract

### Middleware
- `verifyToken`: Reads `Authorization: Bearer <token>`, validates JWT via `verifyAccessToken`, checks DB existence (`401`) and `isBlocked === true` (`403`), and attaches `req.user` (`{ userId, role }` from the JWT payload).
- `verifyAdmin`: Allows `admin` and `super_admin`.
- `verifySuperAdmin`: Allows **only** `super_admin`.
- Global error-handling middleware must catch Zod, Mongoose, and application errors cleanly.

### Auth Endpoints (Consumed by Frontend NextAuth)
Return consistent JSON envelope `{ success: true, message, data: { user: { id, name, email, role, avatarUrl }, accessToken } }` so NextAuth (`CredentialsProvider` and `GoogleProvider`) can store `accessToken` and `role` in its `httpOnly` session cookie:
- `POST /api/auth/register` — Zod v4 validation (`name` min 2, valid `email`, `password` min 8, optional `avatarUrl`), reject duplicate email (`409`), hash password via `User` `pre('save')` hook (`bcryptjs`), force `role: 'user'` / `authProvider: 'local'`, issue JWT (`userId`, `role`), return `201`.
- `POST /api/auth/login` — Zod v4 validation, reject invalid credentials (`401`), reject blocked users (`403`), reject Google-only accounts (`400`: `"This account uses Google sign-in. Please continue with Google."`), verify password with `bcryptjs`, issue JWT (`userId`, `role`), return `200`.
- `POST /api/auth/google` — Zod v4 validation (`{ idToken }`), verify Google ID token via `google-auth-library` (`audience: GOOGLE_CLIENT_ID`), require `email_verified === true` (`401` if invalid/expired/unverified), reject blocked users (`403`), reject existing `local` accounts (`409`: `"An account with this email already exists. Please sign in with email and password."`), find or create user (`authProvider: 'google'`, `role: 'user'`), issue JWT (`userId`, `role`), return `200`.

---

## 5. API Contract

### Sarees CRUD
- `GET /api/sarees` (public) — Server-side escaped case-insensitive regex `search` (`title`, `description`, `category`, `fabric`, `color`), exact case-insensitive `category`/`fabric` filters, `minPrice`/`maxPrice` range (`minPrice <= maxPrice`), `sort` (`newest` | `price_asc` | `price_desc`, default `newest`), `page` (default `1`), `limit` (default `12`, max `100`). Returns `{ success: true, message, meta: { page, limit, total, totalPages }, data: [...] }`.
- `GET /api/sarees/:id` (public) — Single saree details (`400` on invalid ObjectId, `404` if not found).
- `POST /api/sarees` (`verifyToken` + `verifyAdmin` + Zod v4 validation; `imageUrl` restricted to `http`/`https`, `stock` non-negative integer, `price >= 0`).
- `PATCH /api/sarees/:id` (`verifyToken` + `verifyAdmin` + Zod v4 validation; rejects empty bodies).
- `DELETE /api/sarees/:id` (`verifyToken` + `verifyAdmin`) — Hard delete via `findByIdAndDelete`.

### Orders CRUD
- `GET /api/orders/my-orders` (`verifyToken`) — Logged-in user's orders & payment status, sorted newest first with top-level `meta: { page, limit, total, totalPages }` (`page=1`, `limit=12`, max `100`).
- `PATCH /api/orders/:id` (`verifyToken`) — Ownership check: user can partially edit `shippingAddress` (`fullName`, `phone`, `street`, `city`; rejects empty objects) only while `orderStatus === 'Pending'`.
- `DELETE /api/orders/:id` (`verifyToken`) — Ownership check: hard delete via `findByIdAndDelete` only while `orderStatus === 'Pending'`.
- `GET /api/orders` (`verifyToken` + `verifyAdmin`) — All store orders and payments with optional `orderStatus`/`paymentStatus` filters, `userId` populated (`name email avatarUrl`), newest first, and top-level `meta` pagination (`page=1`, `limit=12`, max `100`).
- `PATCH /api/orders/:id/status` (`verifyToken` + `verifyAdmin`) — Enforces status flow: `Pending` → `Paid` | `Cancelled`, `Paid` → `Approved` | `Cancelled`, `Approved` → `Completed` | `Cancelled` (`Completed` and `Cancelled` are terminal). Updates `orderStatus` only; server-verified payment handling (`paymentStatus: 'paid'`, `transactionId`, and `Saree.stock` decrement) stays in `POST /api/payments/verify`.

### Checkout & Payment Verification (Critical Business Rules)
- `POST /api/orders/checkout` (`verifyToken`)
  1. Compute prices/totals on the server from DB `Saree` records (never trust client totals).
  2. Verify every item has sufficient `stock` in DB (prevent overselling/negative stock).
  3. Create order with `orderStatus: 'Pending'` and `paymentStatus: 'unpaid'`.
  4. Initiate SSLCommerz sandbox payment session.
- `POST /api/payments/verify`
  1. Verify payment directly with SSLCommerz **on the server**.
  2. **Only after** successful server verification: update `paymentStatus: 'paid'`, `orderStatus: 'Paid'`, save `transactionId`, and decrement `Saree.stock`.

### User Governance & Stats
- `GET /api/users` (`verifyToken` + `verifyAdmin`) — View all users (exclude password hashes) with optional `search` (`name`/`email`), `role`, and `isBlocked` (`true`/`false`) filters, newest first, and top-level `meta: { page, limit, total, totalPages }` (`page=1`, `limit=12`, max `100`).
- `PATCH /api/users/:id/role` (`verifyToken` + `verifySuperAdmin`) — Explicit `{ role: 'user' | 'admin' }`; rejects self-modification (`400`) and modifying any `super_admin` (`403`).
- `PATCH /api/users/:id/block` (`verifyToken` + `verifySuperAdmin`) — Explicit `{ isBlocked: boolean }` (idempotent); rejects self-modification (`400`) and modifying any `super_admin` (`403`).
- `GET /api/stats/dashboard` (`verifyToken`) — Real DB counts/totals tailored to caller's role (`user`: `{ role, totalOrders, pendingOrders, totalSpent }`; `admin`/`super_admin`: `{ role, totalRevenue, totalOrders, pendingOrders, totalSarees, totalUsers }`). Revenue and `totalSpent` include orders where `paymentStatus === 'paid'` OR `orderStatus` is in `['Paid', 'Approved', 'Completed']`.

---

## 6. Sequential Backend Build Checklist

1. **Phase 1 — Setup & Models:** Configure `.env`, MongoDB Atlas connection, CORS, global error handler, and `User`, `Saree`, `Order` Mongoose schemas.
2. **Phase 2 — Auth & Middleware (Complete):** `/api/auth/register`, `/api/auth/login`, `/api/auth/google`, `verifyToken`, `verifyAdmin`, and `verifySuperAdmin` implemented (`src/app/modules/auth/`, `src/app/utils/jwt.ts`, `src/app/middlewares/{validateRequest,verifyToken,verifyAdmin,verifySuperAdmin}.ts`, `src/app/interface/index.d.ts`, `src/app/routes/index.ts`).
3. **Phase 3 — CRUD & Governance APIs (Complete):**
   - **Sarees CRUD:** `GET /api/sarees`, `GET /api/sarees/:id`, `POST /api/sarees`, `PATCH /api/sarees/:id`, and `DELETE /api/sarees/:id` (`src/app/modules/saree/`, `/api/sarees`).
   - **Orders CRUD:** `GET /api/orders/my-orders`, `GET /api/orders`, `PATCH /api/orders/:id`, `DELETE /api/orders/:id`, and `PATCH /api/orders/:id/status` (`src/app/modules/order/`, `/api/orders`).
   - **User Governance APIs:** `GET /api/users`, `PATCH /api/users/:id/role`, and `PATCH /api/users/:id/block` (`src/app/modules/user/`, `/api/users`).
   - **Stats Overview API:** `GET /api/stats/dashboard` (`src/app/modules/stats/`, `/api/stats`).
4. **Phase 4 — Checkout & Payment Verification:** Implement `POST /api/orders/checkout` (server-side price & stock check) and `POST /api/payments/verify` (SSLCommerz server verification + stock decrement).
5. **Phase 5 — Deployment & Smoke Testing:** Deploy to Vercel, verify CORS & env vars, confirm role middleware blocks cross-role calls even with valid JWTs, verify payment & all 3 role accounts, and finalize `README.md`.

