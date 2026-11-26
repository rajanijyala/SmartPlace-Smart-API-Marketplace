# SmartPlace — Backend REST API Documentation

Base URL (local development): `http://localhost:5000/api`

> **Note:** All seeded catalog APIs are clearly marked with `isSampleDemo: true` and route through SmartPlace's local simulated API Gateway (`/api/gateway/v1/:slug`) so developers can test authentication, rate limiting, and usage telemetry without third-party paid credentials.

---

## 1. Health Check

### `GET /api/health`
Verifies backend availability.
- **Response (`200 OK`)**:
```json
{
  "success": true,
  "service": "SmartPlace API Backend",
  "status": "healthy",
  "timestamp": "2026-11-25T15:00:00.000Z"
}
```

---

## 2. Authentication

*(Note: `/register` and `/login` are rate-limited to 25 attempts per 15 minutes per IP.)*

### `POST /api/auth/register`
Registers a new developer account, hashes the password with bcrypt, initializes default `UserPreference`, and returns a JWT.
- **Body**:
```json
{
  "fullName": "Rajan Sharma",
  "email": "rajan@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```
- **Response (`201 Created`)**: `{ success, message, token, user }`

### `POST /api/auth/login`
Authenticates user credentials and returns a JWT.
- **Body**: `{ "email": "rajan@example.com", "password": "password123" }`
- **Response (`200 OK`)**: `{ success, message, token, user }`

### `GET /api/auth/me`
*(Protected — requires `Authorization: Bearer <token>`)*
Returns the authenticated user profile.

---

## 3. API Marketplace Catalog

### `GET /api/apis`
Lists APIs with search, category filter, sorting, and pagination.
- **Query Params**:
  - `search`: keyword matched across name, descriptions, provider, category, tags
  - `category`: `All` or one of the 10 supported categories
  - `sort`: `popular` | `rating` | `newest` | `name`
  - `featured`: `true`
  - `page`: page number (default `1`)
  - `limit`: items per page (default `9`, max `50`)
- **Response (`200 OK`)**: `{ success, apis, featuredApis, popularApis, categories, categoryCounts, pagination }`

### `GET /api/apis/categories`
Returns all 10 categories with API counts.

### `GET /api/apis/:id`
Returns full API details by MongoDB `_id` or `slug`, increments `popularity`, and records `recentlyAccessedApis` + category interaction if authenticated.

### `POST /api/apis` | `PUT /api/apis/:id` | `DELETE /api/apis/:id`
*(Admin Only — requires valid Bearer JWT and `role: 'admin'`)*
Creates, updates, or deletes an API entry.
- Returns `401 Unauthorized` when no valid JWT is supplied.
- Returns `403 Forbidden` when an authenticated `developer` (non-admin) user calls these endpoints.

---

## 4. User Profile, Bookmarks & Preferences

*(All routes require `Authorization: Bearer <token>`)*

- `GET /api/users/profile` — Returns `user` (excluding `password`/`__v`, with populated `savedApis` and `recentlyAccessedApis` card fields) and `preferences`.
- `PUT /api/users/profile` — Update `fullName`.
- `POST /api/users/saved-apis/:apiId` — Toggle bookmark on an API.
- `GET /api/users/preferences` — Fetch recommendation preferences.
- `PUT /api/users/preferences` — Update `preferredCategories`, `interestedTags`, `experienceLevel`, `useCase`.

---

## 5. API Key Management

*(All routes require `Authorization: Bearer <token>`)*

### `POST /api/keys`
Generates a cryptographically random key (`sp_live_...`), stores its SHA-256 hash (`keyHash`) and `maskedKey`, and returns `rawKey` **once**.
- **Body**: `{ "apiId": "<API_OBJECT_ID>", "name": "Dev Key" }`

### `GET /api/keys`
Lists all API keys belonging to the user with masked values (`sp_live_a1b2••••••••••••••••9f3c`), status (`active` / `revoked`), usage count, and creation date.

### `PATCH /api/keys/:id/revoke`
Marks an active key as `revoked` and sets `revokedAt`. Subsequent gateway requests using it are rejected with `403 REVOKED_API_KEY`.

---

## 6. Smart Recommendation Engine

### `GET /api/recommendations` *(Protected)*
Runs the rule-based weighted scoring engine:
- **Category Match**: 40%
- **Popularity**: 25%
- **Rating**: 20%
- **User Activity & Preferences**: 15%

Returns `recommendations` (each with `api`, `score`, `scoreBreakdown`, and `reasons`), plus `popularApis`, `recentlyAddedApis`, and `categoryHighlight`.

### `GET /api/recommendations/similar/:apiId`
Returns up to 4 similar APIs ranked by category and tag overlap.

---

## 7. Analytics & Usage Telemetry

### `GET /api/analytics/dashboard` *(Protected)*
Returns:
- `stats`: `totalApisAccessed`, `activeApiKeys`, `revokedApiKeys`, `totalRequests`, `successfulRequests`, `failedRequests`, `successRate`
- `dailyUsage`: 7-day daily request breakdown
- `topApis`: top 5 most called APIs with average latency
- `recentlyAccessedApis`: recently viewed APIs
- `recentLogs`: latest 12 gateway request logs

---

## 8. API Gateway Layer

### `ALL /api/gateway/v1/:slug`
Requires header `x-api-key: <RAW_API_KEY>` (or `Authorization: ApiKey <RAW_API_KEY>`).
- Rate limited to **60 requests/minute** per IP (`429 RATE_LIMIT_EXCEEDED`).
- Validates key hash against `APIKey` collection.
- Rejects missing/invalid keys (`401 MISSING_API_KEY` / `INVALID_API_KEY`), revoked keys (`403 REVOKED_API_KEY`), keys scoped to a different API (`403 API_KEY_SCOPE_MISMATCH`), and unknown slugs (`404 API_NOT_FOUND`).
- Records every call (success or failure for resolved keys) in `APIUsage` with status code, method, latency, and timestamp.
- Returns simulated demonstration responses (`isSampleDemo: true`) via `gatewaySimulatorService.js`.
