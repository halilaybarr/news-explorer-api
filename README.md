# News Explorer API

[![CI](https://github.com/halilaybarr/news-explorer-api/actions/workflows/ci.yml/badge.svg)](https://github.com/halilaybarr/news-explorer-api/actions/workflows/ci.yml)

Production-ready RESTful backend API for the **News Explorer** application, built with Node.js, Express 5, and MongoDB/Mongoose. Features JWT authentication, request schema validation, rate limiting, structured logging with header redaction, interactive OpenAPI/Swagger documentation, Docker Compose support, and automated integration tests.

---

## Features

- **Authentication & Authorization**: `bcryptjs` password hashing, JWT Bearer auth, case-insensitive email normalization, and owner-scoped article permissions (`403` protection).
- **Security Hardening**: `helmet` security headers, reverse-proxy-aware global & stricter auth rate limiting, optional CORS origin allowlist, `10kb` JSON body cap, strict `http(s)` URL validation, and redacted request/error logging.
- **Reliability**: DB-first startup with fail-fast production env checks, `GET /health` probe, centralized error handling, and graceful `SIGINT`/`SIGTERM` shutdown.
- **Developer Experience**: Interactive OpenAPI 3.0 Swagger UI at `/docs`, one-command Docker Compose setup, ESLint (`airbnb-base`), and Jest + Supertest + `mongodb-memory-server` integration tests.

---

## API Endpoints

Interactive docs are available at **`/docs`** (and raw OpenAPI JSON at **`/docs.json`**).

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Service health & MongoDB connection status |
| `GET` | `/docs` | Public | Interactive Swagger UI documentation |
| `POST` | `/signup` | Public | Register a new user |
| `POST` | `/signin` | Public | Authenticate and receive a JWT token |
| `GET` | `/users/me` | Bearer JWT | Get current authenticated user profile |
| `GET` | `/articles` | Bearer JWT | List current user's saved articles (newest first; supports `?keyword=...`) |
| `POST` | `/articles` | Bearer JWT | Save a new article |
| `DELETE` | `/articles/:articleId` | Bearer JWT | Delete a saved article owned by the current user |

### Quick `curl` Examples

```bash
# 1. Register
curl -X POST http://localhost:3000/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"reader@example.com","password":"Password123!","name":"Jane Doe"}'

# 2. Sign in and capture JWT
TOKEN=$(curl -s -X POST http://localhost:3000/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"reader@example.com","password":"Password123!"}' | jq -r .token)

# 3. Save an article
curl -X POST http://localhost:3000/articles \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "keyword": "technology",
    "title": "Clean Energy Breakthrough",
    "text": "Researchers announced a solid-state battery milestone.",
    "date": "2026-10-15T14:30:00Z",
    "source": "Tech Daily",
    "link": "https://example.com/articles/clean-energy",
    "image": "https://example.com/images/clean-energy.jpg"
  }'

# 4. List saved articles (optionally filtered by keyword)
curl "http://localhost:3000/articles?keyword=technology" \
  -H "Authorization: Bearer $TOKEN"
```

### Error Responses

All errors return a consistent JSON shape (`{ "message": "..." }`):

| Status | Meaning |
| --- | --- |
| `400` | Validation error, malformed JSON, or invalid `articleId` |
| `401` | Missing/invalid JWT or incorrect credentials |
| `403` | Attempting to delete an article owned by another user |
| `404` | Resource or route not found |
| `409` | Email address already registered |
| `413` | Request payload exceeds `10kb` limit |
| `429` | Rate limit exceeded |
| `500` | Unexpected server error |

---

## Local Setup

### Option A: Docker Compose (Recommended)

Starts both the API and MongoDB 7 with health checks:

```bash
docker compose up --build
```

The API will be available at `http://localhost:3000` and Swagger docs at `http://localhost:3000/docs`.

### Option B: Node.js + Local MongoDB

1. Install dependencies (requires Node.js `>=20`):
   ```bash
   npm install
   ```

2. Create `.env` from the template:
   ```bash
   cp .env.example .env
   ```

3. Start the server:
   ```bash
   # Development (auto-reload)
   npm run dev

   # Production
   npm start
   ```

---

## Environment Variables

| Variable | Required in Prod | Default (Dev) | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | Yes | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | No | `3000` | Port to bind the HTTP server |
| `MONGODB_URI` | Yes | `mongodb://localhost:27017/newsexplorerdb` | MongoDB connection URI |
| `JWT_SECRET` | Yes | `dev-secret` | Secret key used to sign/verify JWTs |
| `JWT_EXPIRES_IN` | No | `7d` | Token expiration window |
| `ALLOWED_ORIGINS` | No | *(all origins)* | Comma-separated CORS allowlist (e.g. `https://app.example.com,http://localhost:5173`) |

---

## Testing & Linting

Integration tests run against an isolated in-memory MongoDB instance (`mongodb-memory-server`)—no local MongoDB installation required:

```bash
# Run integration tests
npm test

# Run tests with coverage report
npm run test:coverage

# Run ESLint (Airbnb Base)
npm run lint
```

---

## Project Structure

```text
├── app.js                  # Express app configuration & Swagger mount
├── controllers/            # Async route handlers (users, articles)
├── docs/openapi.yaml       # OpenAPI 3.0.3 API specification
├── middleware/             # Auth, validation, rate limiters, logging, error handling
│   └── errors/             # Custom HTTP error classes
├── models/                 # Mongoose schemas & indexes (User, Article)
├── routes/                 # Route definitions & /health endpoint
├── tests/                  # Jest + Supertest integration tests
└── utils/                  # Centralized config, constants, graceful server bootstrap
```

---

## Deployment

Live API: `https://hanewsexplorerapi.mooo.com`
