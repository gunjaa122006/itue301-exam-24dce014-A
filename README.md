# SwiftParcel Courier Booking & Tracking System

**Course:** ITUE301 — Open-Book Practical Examination (Set A) · CSPIT, CHARUSAT  
**Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) · `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `EventEmitter`

---

## Project Structure

```text
.
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── config/db.js
│   ├── events/parcelEvents.js
│   ├── listeners/notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── notFoundHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/cache.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── BookParcelPage.jsx
            ├── MyParcelsPage.jsx
            └── AgentPanel.jsx
```

---

## MongoDB Setup Steps

1. Start your local MongoDB service (default `mongodb://127.0.0.1:27017`) or create a free MongoDB Atlas cluster and obtain the connection URI.
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_strong_secret_key
   PORT=5000
   ```
3. Run the seed script from `/backend` to create 4 hubs (including 1 non-operational hub, **Surat South Hub**) and demo accounts:
   ```bash
   cd backend
   npm run seed
   ```
   - Seeded Customer: `customer@swiftparcel.in` / `customer123` (role: `customer`)
   - Seeded Delivery Agent: `agent@swiftparcel.in` / `agent123` (role: `agent`, created directly in MongoDB)
4. Collections created in MongoDB (exact names): `Customer`, `Hub`, `Parcel`.

---

## How to Run

### 1. Backend (`/backend`)
```bash
cd backend
npm install
# Configure backend/.env (see backend/.env.example)
npm run seed
npm start
# or: node server.js
```
The API listens on `http://localhost:5000` (base path `/api/v1`).

### 2. Frontend (`/frontend`)
```bash
cd frontend
npm install
# Configure frontend/.env with VITE_API_URL=http://localhost:5000
npm run dev
```
To create a production build:
```bash
cd frontend
npm run build
```

---

## REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a customer (`bcrypt` hash, `role` forced to `customer`) |
| `POST` | `/api/v1/auth/login` | Public | Verify credentials and issue 1-hour JWT (`{ id, role }`) |
| `GET` | `/api/v1/hubs` | Public | List hubs (`node-cache` 60s TTL, `X-Cache: MISS/HIT`) |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle `isOperational` and invalidate `hubs:all` cache key |
| `POST` | `/api/v1/parcels` | Customer | Validate hub/body, compute charge server-side, emit `parcel-booked` |
| `GET` | `/api/v1/parcels/my` | Customer | List logged-in customer's parcels (newest first, populated `originHubId`) |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel own parcel if status is `booked` (`403` if non-owner, `400` if not `booked`) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Advance status strictly forward: `booked → in-transit → out-for-delivery → delivered` |

---

## Task 2: Lazy Loading & Bundle-Size Measurement

`AgentPanel` is loaded on demand with `React.lazy(() => import('./pages/AgentPanel'))` and `<Suspense fallback={<div>Loading agent tools…</div>}>`.

| Build Configuration | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk | Notes |
| :--- | :--- | :--- | :--- |
| **Before lazy loading** (static import) | `273.42 kB` (gzip: `85.95 kB`) | None (bundled in main chunk) | `AgentPanel` code ships to every customer on initial load |
| **After lazy loading** (`React.lazy` + `Suspense`) | `273.50 kB` (gzip: `86.34 kB`) | `AgentPanel-ClrTHbpk.js` — `1.96 kB` (gzip: `0.97 kB`) | Separate chunk downloaded only when an agent opens `/agent` (Vite adds a small dynamic-import preload helper once in `index.js`) |

---

## Task 3: Richardson Maturity Model Analysis

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model. It models distinct noun-based resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses appropriate HTTP methods (`GET`, `POST`, `PATCH`) together with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), but does not embed HATEOAS hypermedia navigation links required for Level 3.

---

## Task 5: Caching Performance Evidence (`GET /api/v1/hubs`)

Measured against `GET /api/v1/hubs` (cache invalidated via `PATCH /api/v1/hubs/:id` between MISS runs):

| Run | `X-Cache: MISS` (MongoDB) | `X-Cache: HIT` (`node-cache`) |
| :--- | :--- | :--- |
| Run 1 | `11.35 ms` | `12.88 ms` |
| Run 2 | `13.06 ms` | `2.21 ms` |
| Run 3 | `21.83 ms` | `11.25 ms` |
| **Average** | **`15.41 ms`** | **`8.78 ms`** |

**Interpretation:** Serving hub data from in-memory `node-cache` reduced average response time by ~43% on localhost (from `15.41 ms` to `8.78 ms`) by avoiding MongoDB query execution, network serialization, and BSON deserialization—a gain that scales even more dramatically under remote database latency or peak traffic.

---

## Task 5: Event-Driven Asynchronous Notification Log Evidence

`POST /api/v1/parcels` emits `parcel-booked` without awaiting the 2-second SMS listener, returning `201 Created` immediately:

```text
[NOTIFY] start 2026-12-08T07:53:27.794Z | Parcel SP17967164077906499 to Pune for customer@swiftparcel.in
[POST] [/api/v1/parcels] [201] [9 ms]
...
[NOTIFY] done 2026-12-08T07:53:29.799Z | SMS sent for SP17967164077906499 to customer@swiftparcel.in
```

The `requestLogger` line for `POST /api/v1/parcels` (`201`, `9 ms`) completes roughly 2 seconds before `[NOTIFY] done`, proving the API response is non-blocking.

---

## Task 5: Scaling Analysis (3 Load-Balanced Backend Instances)

When running 3 Express instances behind a load balancer, in-process `node-cache` causes **cache inconsistency**: when an agent sends `PATCH /api/v1/hubs/:id` to Instance 1, only Instance 1 invalidates `hubs:all`, while Instances 2 and 3 keep serving stale hub data for up to 60 seconds and duplicate memory/DB misses. Similarly, an in-process `EventEmitter` is **non-durable and isolated to one process**: if the instance crashes during the 2-second SMS task, the event is permanently lost, and background work cannot be load-balanced or retried across workers. To maintain **stateless service design** (where no instance holds local state and any instance can serve any request identically), replace `node-cache` with a centralized distributed cache such as **Redis**, and replace the in-process `EventEmitter` with a durable message broker / job queue such as **RabbitMQ**, **Apache Kafka**, or **Redis + BullMQ** consumed by independent worker processes.
