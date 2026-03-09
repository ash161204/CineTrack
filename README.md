# 🎬 CineTrack

> Backend REST API for a movie rental system built with Node.js, Express, and MongoDB. The service manages users, authentication, genres, movies, customers, rentals, and returns, with JWT-based authorization, Joi validation, Mongoose models, and automated API tests.

---

## 📊 Project Snapshot

| Metric                    | Value                                                           |
| ------------------------- | --------------------------------------------------------------- |
| 🗂️ API Resource Modules   | 7 modules mounted under `/api/*`                                |
| 🔀 Route Handlers         | 21 across catalog, customer, auth, rental, and return workflows |
| 🧩 Mongoose Domain Models | 5 — `Genre`, `Movie`, `Customer`, `Rental`, `User`              |
| 🧪 Test Suite             | 5 files · 36 Jest test cases                                    |

---

## 🛠️ Tech Stack

| Layer          | Technology                                     |
| -------------- | ---------------------------------------------- |
| **Runtime**    | Node.js 18+                                    |
| **Framework**  | Express 5                                      |
| **Database**   | MongoDB with Mongoose 9                        |
| **Validation** | Joi, `joi-objectid`, `joi-password-complexity` |
| **Auth**       | JWT via `jsonwebtoken` + `bcrypt`              |
| **Security**   | `helmet`, `compression`                        |
| **Logging**    | Winston                                        |
| **Testing**    | Jest + Supertest                               |

---

## ⚙️ Core Capabilities

- 👤 User signup with password complexity checks and bcrypt hashing
- 🔑 Login endpoint that validates credentials and returns a JWT
- 🛡️ Protected routes using `x-auth-token`
- 🔒 Admin-only delete operations for selected resources
- 📋 CRUD APIs for genres, customers, and movies
- 🎥 Rental checkout flow that creates a rental and decrements movie stock in a Mongoose session
- 🔄 Return processing that sets `dateReturned`, calculates `rentalFee`, and increments stock
- 🧱 Centralized request validation and error logging middleware

---

## 🌐 API Surface

<details>
<summary><strong>🎭 Genres</strong></summary>

```
GET    /api/genres
GET    /api/genres/:id
POST   /api/genres
PUT    /api/genres/:id
DELETE /api/genres/:id
```

</details>

<details>
<summary><strong>👥 Customers</strong></summary>

```
GET    /api/customers
GET    /api/customers/:id
POST   /api/customers
PUT    /api/customers/:id
DELETE /api/customers/:id
```

</details>

<details>
<summary><strong>🎬 Movies</strong></summary>

```
GET    /api/movies
GET    /api/movies/:id
POST   /api/movies
PUT    /api/movies/:id
DELETE /api/movies/:id
```

</details>

<details>
<summary><strong>📦 Rentals, Users, Auth & Returns</strong></summary>

```
GET    /api/rentals
POST   /api/rentals
POST   /api/users
GET    /api/users/me
POST   /api/auth
POST   /api/returns
```

</details>

---

## 🗃️ Project Structure

```
CineTrack/
├── 📄 index.js           → App bootstrap and server startup
├── 🚀 startup/           → Config checks, DB connection, middleware wiring, logging
├── 🔀 routes/            → REST handlers for each resource
├── 🧩 models/            → Mongoose schemas + Joi validators
├── 🛡️  middleware/        → Auth, admin checks, validation, ObjectId validation, error handling
└── 🧪 tests/             → Unit and integration coverage for auth, genres, returns, token generation
```

---

## ⚙️ Configuration

The application validates two required config values at startup:

- `db.host`
- `jwtPrivateKey`

| File                                       | Purpose                                                         |
| ------------------------------------------ | --------------------------------------------------------------- |
| `config/default.json`                      | Default DB host — `mongodb://localhost/cinetrack`               |
| `config/test.json`                         | Test DB host — `mongodb://localhost/test_cinetrack`             |
| `config/custom-environment-variables.json` | Env var mapping for `MONGODB_URI` and `cinetrack_jwtPrivateKey` |

**Required environment variable:**

```powershell
$env:cinetrack_jwtPrivateKey="your-secure-jwt-secret"
```

**Optional overrides:**

```powershell
$env:MONGODB_URI="mongodb://localhost/cinetrack"
$env:PORT="3000"
```

---

## 🚀 Local Setup

**1.** Install dependencies:

```bash
npm install
```

**2.** Start MongoDB locally, or provide a valid `MONGODB_URI`.

**3.** Set `cinetrack_jwtPrivateKey` before starting the app. Without it, the server throws a fatal startup error.

**4.** Start the API:

```bash
npm start
```

**5.** Verify the service:

```
GET http://localhost:3000/api/genres
```

> The server defaults to port `3000` unless `PORT` is set.

---

## 🧪 Testing

```bash
npm test                                          # Jest in watch mode (--runInBand --detectOpenHandles)
npx jest --runInBand --detectOpenHandles          # One-time run outside watch mode
```

- ✅ 36 tests across 5 files
- 🗄️ Integration tests target the `test_cinetrack` MongoDB database
- 📁 Coverage artifacts present under `coverage/`

---

## 📝 Notes

> ⚠️ **Transactions** — Rental creation uses a Mongoose session-based transaction flow. MongoDB transactions require a replica set-enabled deployment for the rental checkout flow.

> 💰 **Fee Calculation** — Return processing calculates fees from the number of elapsed days and the movie's daily rental rate.

> 📋 **Logging** — Errors are logged to `logs/app.log` via Winston.
