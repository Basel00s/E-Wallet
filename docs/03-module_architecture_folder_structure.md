# <span style="color:#58A6FF;">E-Wallet — NestJS Module Architecture (Phases 1–4)</span>

This document defines the feature-based NestJS module boundaries, `src/` folder structure, and dependency rules for **Phases 1 through 4** of the E-Wallet backend.

---

## <span style="color:#3FB950;">1. Core Modules Overview</span>

Each feature module owns its own TypeORM entity, DTOs, service, and controller.

| Module | Owns Entity | Responsibility | Target Phase |
| :--- | :--- | :--- | :--- |
| **`DatabaseModule`** | *(Config)* | TypeORM + SQL Server (`mssql`) connection, `DataSource`, and versioned migrations (`synchronize: false`) | Phase 1 |
| **`CommonModule`** | *(Shared)* | Global `HttpExceptionFilter` (standard error JSON), `@CurrentUser()` decorator, Base64 cursor pagination helper | Phase 1 |
| **`UsersModule`** | `User` | User persistence and lookups by `id`, `email`, or `phone` | Phase 2 |
| **`AuthModule`** | *(None)* | `POST /auth/register` (atomic `User` + `Wallet` creation), `POST /auth/login`, JWT Strategy & `JwtAuthGuard` | Phase 2 |
| **`WalletsModule`** | `Wallet`, `Bank` | `GET /wallets/me`, `POST /wallets/deposit`, `POST /wallets/withdraw` (ACID + `UPDLOCK, ROWLOCK`) | Phase 3 |
| **`TransactionsModule`** | `Transaction` | `POST /transfers` (deadlock-safe P2P), `GET /transactions` (cursor pagination), `GET /transactions/:referenceCode` | Phase 4 |
| **`NotificationsModule`** | `Notification` | Creating alerts on deposit/transfer, `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` | Phase 4 |

> **Deferred:** `AdminModule` is intentionally omitted until a later phase to avoid carrying empty boilerplate folders.

---

## <span style="color:#3FB950;">2. Recommended `src/` Folder Structure</span>

```text
src/
├── common/                         # Shared utilities & cross-cutting concerns
│   ├── decorators/                 # @CurrentUser()
│   ├── filters/                    # Global HttpExceptionFilter (standard error envelope)
│   └── utils/                      # Cursor encode/decode helper (created_at + id)
├── config/                         # Environment validation & TypeORM DataSource config
├── database/
│   ├── migrations/                 # Versioned TypeORM migrations (synchronize: false)
│   └── seeds/                      # Seed script for the pooled Bank account row
├── modules/
│   ├── auth/                       # AuthController, AuthService, JwtStrategy, JwtAuthGuard, DTOs
│   ├── users/                      # User entity, UsersService
│   ├── wallets/                    # Wallet & Bank entities, WalletsController, WalletsService, DTOs
│   ├── transactions/               # Transaction entity, TransactionsController, TransactionsService, DTOs
│   └── notifications/              # Notification entity, NotificationsController, NotificationsService, DTOs
├── app.module.ts                   # Root module wiring all feature & config modules
└── main.ts                         # Global ValidationPipe, /api/v1 prefix, Swagger setup
```

---

## <span style="color:#3FB950;">3. Dependency & Architecture Rules</span>

### <span style="color:#F0883E;">One-Way Module Imports (No Circular Dependencies)</span>
Keep dependencies strictly one-directional so NestJS never hits circular dependency errors:
* `AuthModule` → imports `UsersModule` (and uses `DataSource` / `WalletsModule` for atomic `User` + `Wallet` onboarding).
* `TransactionsModule` → imports `WalletsModule` and `NotificationsModule`.
* `WalletsModule` → imports `NotificationsModule` (for deposit alerts).
* `UsersModule` and `NotificationsModule` → leaf modules (do not import `AuthModule` or `TransactionsModule`).

### <span style="color:#F0883E;">Pooled `Bank` Lives Inside `WalletsModule`</span>
Because the pooled `Bank` entity is only seeded once and updated during deposits and withdrawals, it stays inside `WalletsModule` instead of creating a separate `BanksModule`.

### <span style="color:#F0883E;">Singleton Services Only</span>
All services remain default singleton scope (never `Scope.REQUEST`) to avoid garbage collection pressure under load.

### <span style="color:#F0883E;">Global Request Pipeline (`main.ts`)</span>
* **URI Prefix & Versioning:** `/api/v1/...`
* **Global `ValidationPipe`:** `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`
* **Global `HttpExceptionFilter`:** Formats all `4xx`/`5xx` errors into the standard error envelope defined in `docs/02-api-contract.md`.