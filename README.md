# Smart API Marketplace (SmartPlace)

A full-stack SaaS web application where developers can discover, explore, compare, bookmark, and test APIs from a centralized developer workspace. SmartPlace features JWT authentication, SHA-256 hashed API key management, a rate-limited simulated API gateway, usage analytics, saved APIs/bookmarks, user preference customization, and a rule-based weighted recommendation engine.

---

## Technology Stack

- **Frontend:** React 18, Vite, React Router DOM, Tailwind CSS v4, Axios, Lucide React
- **Backend:** Node.js, Express.js, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Express Rate Limit
- **Database:** MongoDB (MongoDB Atlas or local MongoDB) with Mongoose ODM
- **Recommendation Engine:** Modular JavaScript rule-based weighted scoring service (Category Match 40%, Popularity 25%, Rating 20%, User Activity & Preferences 15%)

---

## Implemented Features

- **JWT Authentication & Protected Routes:** Registration (`POST /api/auth/register`), login (`POST /api/auth/login`), profile session verification (`GET /api/auth/me`), `bcryptjs` password hashing, and automatic session cleanup on `401` responses.
- **API Marketplace & Details:** Keyword search, 10-category filtering, sorting (`popular`, `rating`, `newest`, `name`), pagination, featured/popular highlights, interactive API documentation, sample cURL/JSON previews, and similar API suggestions.
- **Admin-Only Catalog Write Authorization:** Public read access (`GET /api/apis`, `GET /api/apis/categories`, `GET /api/apis/:id`) is open to visitors and developers, while `POST /api/apis`, `PUT /api/apis/:id`, and `DELETE /api/apis/:id` require both a valid JWT (`protect`) and `role: 'admin'` (`adminOnly`). Standard `developer` accounts receive HTTP `403` if attempting write operations.
- **API Key Generation & Revocation:** Cryptographically random keys (`sp_live_...`) generated via Node `crypto.randomBytes`, shown **once** upon creation with copy support, stored only as SHA-256 hashes alongside masked previews, and revocable at any time (`PATCH /api/keys/:id/revoke`).
- **API Gateway & Live Sandbox Testing:** Authenticates `x-api-key` headers (or `Authorization: ApiKey <key>`), rejects missing/invalid keys (`401`), revoked keys (`403`), and wrong-API scoped keys (`403`), enforces a 60 requests/minute gateway rate limit, records `APIUsage`, and lets users send test requests directly from the API Details page.
- **Usage Analytics Dashboard:** Displays unique APIs accessed, active/revoked API key counts, total/successful/failed request counts, a 7-day request chart, most used APIs, recently accessed APIs, and recent gateway request logs.
- **Saved APIs / Bookmarks:** Toggle bookmarks from any API Details page (`POST /api/users/saved-apis/:apiId`) and view or remove saved APIs on the dedicated `/saved-apis` page (`GET /api/users/profile`).
- **Personalized Recommendations & User Preferences:** Ranks APIs with human-readable match explanations, shows popular/recently added/category highlights, and lets developers customize preferred categories, interest tags, and project use cases (`GET/PUT /api/users/preferences`).

---

## Project Structure

```text
smart-api-marketplace/
|-- frontend/
|   |-- src/
|   |   |-- components/     # Navbar, Footer, ApiCard, ProtectedRoute, LoadingSpinner
|   |   |-- context/        # AuthContext & toast notification state
|   |   |-- layouts/        # PublicLayout & DashboardLayout (responsive sidebar)
|   |   |-- pages/          # LandingPage, RegisterPage, LoginPage, MarketplacePage,
|   |   |                   # ApiDetailsPage, DashboardPage, SavedApisPage,
|   |   |                   # ApiKeysPage, RecommendationsPage
|   |   |-- services/       # apiClient & smartplaceService wrappers
|   |   |-- styles/         # Tailwind CSS entry (index.css)
|   |   |-- App.jsx         # Public and protected route definitions
|   |   `-- main.jsx
|   |-- index.html
|   `-- vite.config.js      # Proxies /api requests to http://localhost:5000 in dev
|-- backend/
|   |-- config/             # db.js (MongoDB connection via MONGO_URI)
|   |-- controllers/        # authController, apiController, userController,
|   |                       # apiKeyController, analyticsController, recommendationController
|   |-- middleware/         # authMiddleware (protect, optionalAuth, adminOnly),
|   |                       # apiGatewayMiddleware, errorMiddleware
|   |-- models/             # User, API, APIKey, APIUsage, UserPreference
|   |-- routes/             # authRoutes, apiRoutes, userRoutes, apiKeyRoutes,
|   |                       # analyticsRoutes, recommendationRoutes, gatewayRoutes
|   |-- seed/               # seedData.js (16 demonstration APIs across 10 categories)
|   |-- services/           # recommendationService, gatewaySimulatorService
|   |-- utils/              # apiKeyUtils, jwtUtils, validators
|   `-- server.js
|-- docs/
|   `-- API_DOCUMENTATION.md
|-- .env.example
`-- .gitignore
```

---

## Prerequisites

1. **Node.js** (v18+ recommended) and **npm**
2. **MongoDB**: Either a **MongoDB Atlas** cloud cluster (recommended) or a **local MongoDB Community Server** instance

---

## Installation & Setup (Windows PowerShell)

### 1. Configure Environment Variables

Copy `.env.example` to `backend\.env` using PowerShell:

```powershell
Copy-Item .env.example backend\.env
```

Edit `backend\.env` and provide your own values (never commit `backend\.env` to version control):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

You can generate a strong random `JWT_SECRET` in PowerShell using Node:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Configure MongoDB (Atlas or Local)

#### Option A: MongoDB Atlas (Cloud)
1. Create a free cluster in MongoDB Atlas.
2. Under **Database Access**, create a database user with read/write permissions.
3. Under **Network Access**, allow your current IP address (or `0.0.0.0/0` for temporary development).
4. Copy the driver connection string and set `MONGO_URI` in `backend\.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/smartplace?retryWrites=true&w=majority
   ```

#### Option B: Local MongoDB
1. Install and start MongoDB Community Server locally on port `27017`.
2. Set `MONGO_URI` in `backend\.env`:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/smartplace
   ```

### 3. Install Dependencies

```powershell
Set-Location backend
npm install

Set-Location ..\frontend
npm install
```

*(If npm encounters a TLS certificate verification error on Windows such as `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, set `$env:NODE_OPTIONS="--use-system-ca"` in your PowerShell session before running `npm install`.)*

### 4. Seed Demonstration APIs

Populate the **16 demonstration APIs** across all 10 categories (`Weather`, `Payment`, `Maps`, `Artificial Intelligence`, `Authentication`, `News`, `Finance`, `Communication`, `Education`, `Social Media`):

```powershell
Set-Location backend
npm run seed
```

*(Note: `server.js` also automatically seeds these 16 sample APIs on startup if the `apis` collection is empty.)*

### 5. Run the Application

Open two PowerShell terminals from the project root:

**Terminal 1 — Backend (`http://localhost:5000`):**
```powershell
Set-Location backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```powershell
Set-Location frontend
npm run dev
```

Verify backend health in a browser or PowerShell:
```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

---

## Demonstration APIs Notice

All 16 seeded catalog APIs are clearly flagged with `isSampleDemo: true` and are **demonstration APIs**, not live third-party production integrations. Requests sent to `/api/gateway/v1/:slug` are handled by SmartPlace's local simulated gateway (`gatewaySimulatorService.js`) so you can safely test real API key authentication, key revocation, rate limiting, and usage analytics without external API credentials or billing.

---

## Security & Authorization Highlights

- **Password Security:** Passwords hashed with `bcryptjs` (12 salt rounds).
- **JWT Authentication:** Protected user routes verify `Authorization: Bearer <token>`.
- **Role-Based Catalog Writes:** Normal developers can register, log in, browse APIs, manage bookmarks/keys, and view analytics; only `admin` users can create, update, or delete API catalog entries (`POST/PUT/DELETE /api/apis`). Admin API management is exposed via REST endpoints (no separate admin web UI is included in this MVP).
- **Hashed API Keys:** API keys (`sp_live_...`) are shown once on generation and stored exclusively as SHA-256 hashes plus masked display strings (`sp_live_a1b2...`).
- **Gateway Enforcement:** Invalid, revoked, or mismatched-scope API keys are rejected (`401` / `403`) and usage is logged.
- **HTTP Hardening:** Helmet security headers, configured CORS origin, and Express rate limiters on `/api` and `/api/gateway`.
