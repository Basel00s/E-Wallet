# E-Wallet Backend API

A production-oriented E-Wallet backend built with **NestJS**, **TypeScript**, **SQL Server**, and **TypeORM**, designed following software engineering principles (design and documentation before code, phased delivery, and strict concurrency/financial integrity constraints).

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | NestJS (TypeScript) |
| **Database** | Microsoft SQL Server (`mssql`) |
| **ORM & Migrations** | TypeORM (`synchronize: false`, versioned migrations only) |
| **Infrastructure** | Docker *(planned)* |
| **Queues & Caching** | Redis & BullMQ *(planned for later phases)* |

---

## Project Documentation (Docs-as-Code)

All architectural and design artifacts live inside `/docs`:

```text
e-wallet/
├── docs/
│   ├── erd/
│   │   └── ewallet-erd.drawio          # 6-entity Crow's Foot ERD
│   ├── 01-use-cases-and-rules.md       # Functional use cases & business rules (Phases 2–4)
│   ├── 02-api-contract.md              # REST API contract (in progress)
│   └── 03-technical-constraints.md     # SQL Server, concurrency & NestJS edge cases
├── src/
└── README.md
```

---

## Core Data Model (6 Entities)

* **`User`** — Customer identity, contact info (`email`, `phone`), verification status, and account lifecycle (`ACTIVE`, `SUSPENDED`, `CLOSED`).
* **`Wallet`** — User balance, currency, and wallet status (`ACTIVE`, `FROZEN`, `CLOSED`).
* **`Transaction`** — Append-only ledger of `DEPOSIT`, `WITHDRAWAL`, `TRANSFER`, and `REVERSAL` records with unique `reference_code`.
* **`Bank`** — The e-wallet's pooled bank account holding total customer liquidity.
* **`Admin`** — Standalone administrative account entity (kept separate from `User`).
* **`Notification`** — In-app, email, and SMS alerts linked to users and optionally to transactions.

> See [`docs/erd/ewallet-erd.drawio`](./docs/erd/ewallet-erd.drawio) for the full schema and relationships.

---

## Design Decisions & Rationale

| Decision | Why |
|---|---|
| **Separate `Admin` and `User` entities** | Keeps authentication flows, security boundaries, and table schemas cleanly isolated instead of overloading a single table. |
| **Pooled `Bank` account model** | Models how real e-wallets hold aggregated user funds in company-owned bank accounts, keeping deposits/withdrawals simple and auditable. |
| **Lean initial schema** | Intentionally excluded `Transaction.description`, `Bank.account_number`/`iban`, and `Admin.role` during Phases 1–4 to avoid premature complexity; these can be added cleanly via migrations later. |
| **Migrations only (`synchronize: false`)** | Prevents TypeORM from accidentally dropping columns or corrupting data in production-like environments. |
| **Design before code** | Locking down the ERD, use cases, API contract, and SQL Server edge cases before Phase 1 avoids costly schema and endpoint rewrites. |

---

## Engineering Constraints & Edge Cases Tracked

Tracked in detail in [`docs/03-technical-constraints.md`](./docs/03-technical-constraints.md):

* **Concurrency & Double-Spending:** ACID transactions with pessimistic write locks (`UPDLOCK, ROWLOCK`).
* **Deadlock Prevention (SQL Server Error 1205):** Deterministic ascending `wallet_id` lock ordering on P2P transfers + retry logic.
* **Idempotency:** Required `Idempotency-Key` header on all money-moving endpoints to prevent duplicate charges on network retries.
* **Money Precision:** `DECIMAL(19, 4)` or `BIGINT` (smallest currency unit) — no SQL Server `MONEY` or JS floating-point math.
* **Query & Pagination Performance:** `READ_COMMITTED_SNAPSHOT ON`, composite indexes for Index Seeks, cursor-based (keyset) pagination, and N+1 query auditing.
* **Runtime & Pool Safety:** Guaranteed `QueryRunner.release()` in `finally` blocks, singleton NestJS services (`nestjs-cls`), and offloading heavy jobs to BullMQ in later phases.

---

## Phase Progress Log

* [x] **Design — Data Modeling:** Finalized 6 core entities and generated `ewallet-erd.drawio`.
* [x] **Design — Requirements:** Documented UC-01 through UC-10 in `docs/01-use-cases-and-rules.md`.
* [x] **Design — Technical Constraints:** Documented SQL Server, concurrency, and NestJS runtime edge cases in `docs/03-technical-constraints.md`.
* [ ] **Design — REST API Contract:** Define endpoints, payloads, and status codes in `docs/02-api-contract.md`.
* [ ] **Phase 1 — Project Setup:** NestJS bootstrap, SQL Server (`mssql`) connection, TypeORM migrations, and config validation.
* [ ] **Phase 2 — Authentication & Onboarding:** Registration (atomic user + wallet creation), JWT access/refresh tokens, logout.
* [ ] **Phase 3 — Wallet Core:** Balance lookup, deposits, and withdrawals via pooled `Bank`.
* [ ] **Phase 4 — P2P Transfers, History & Notifications:** Deadlock-safe transfers, cursor-paginated history, receipts, and alerts.