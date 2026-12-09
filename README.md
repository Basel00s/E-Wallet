# E-Wallet Backend API

A phased, backend-focused E-Wallet system built with **NestJS**, **TypeScript**, **SQL Server**, and **TypeORM**.

This project follows a **Docs-as-Code** and **Software Engineering** workflow: every phase is designed, documented, and justified before implementation, and this README is updated incrementally as the system evolves.

---

## Current Project Status

| Stage | Status | Notes |
|---|---|---|
| **1. Planning & Phased Roadmap** | Done | Core scope defined; incremental phase-by-phase build |
| **2. Data Modeling (ERD)** | Done | 6 core entities designed in `docs/erd/ewallet-erd.drawio` |
| **3. Use Cases & Business Rules** | In Progress | Defining core flows and edge cases |
| **4. REST API Contract** | Pending | To be documented in `docs/02-api-contract.md` |
| **5. Phase 1 Implementation** | Pending | NestJS setup, SQL Server connection, TypeORM migrations |

---

## Tech Stack (Current Core)

* **Framework:** NestJS (TypeScript)
* **Database:** Microsoft SQL Server
* **ORM:** TypeORM (migrations only, `synchronize: false`)
* **Diagrams & Docs:** draw.io + Markdown (`/docs`)

*(Additional tools such as JWT, Swagger, Redis/BullMQ, Docker, and Jest will be added as their respective phases begin.)*

---

## Repository Structure

```text
e-wallet/
├── docs/
│   ├── erd/
│   │   └── ewallet-erd.drawio       # Current 6-entity ERD
│   ├── 01-use-cases-and-rules.md    # (In Progress)
│   └── 02-api-contract.md           # (Upcoming)
└── README.md
```

---

## Data Model (Phase 1–4 Core)

The initial schema focuses on **6 core entities** to keep the foundation clean before adding advanced features (KYC, payment requests, webhooks, etc.) in later phases:

1. **`User`** — Registered customers (`id`, `first_name`, `last_name`, `email`, `phone`, `password_hash`, `address`, `date_of_birth`, `is_verified`, `status`, `created_at`, `updated_at`).
2. **`Wallet`** — Stores a user's digital balance per currency (`id`, `user_id`, `balance`, `currency`, `status`, `created_at`, `updated_at`).
3. **`Transaction`** — Append-only record of deposits, withdrawals, transfers, and reversals (`id`, `reference_code`, `type`, `status`, `amount`, `currency`, `sender_wallet_id`, `receiver_wallet_id`, `bank_id`, `created_at`).
4. **`Bank`** — Represents the e-wallet's own pooled bank account (`id`, `bank_name`, `account_holder_name`, `balance`, `currency`, `is_active`, `created_at`).
5. **`Admin`** — Standalone entity for system administrators (`id`, `first_name`, `last_name`, `email`, `password_hash`, `is_active`, `last_login_at`, `created_at`).
6. **`Notification`** — Stores OTPs and transaction alerts (`id`, `user_id`, `transaction_id`, `type`, `channel`, `title`, `message`, `is_read`, `created_at`).

### Core Relationships
* `User` **1 : N** `Wallet`
* `User` **1 : N** `Notification`
* `Wallet` **0..1 : N** `Transaction` (as `sender_wallet_id` and `receiver_wallet_id`)
* `Bank` **0..1 : N** `Transaction` (via `bank_id`)
* `Transaction` **0..1 : N** `Notification` (nullable `transaction_id` so OTPs don't require a transaction)

---

## Design Decisions & Rationale (Why I Did This)

* **Start with 6 core entities and upgrade phase by phase:**  
  Avoids over-engineering upfront. Extra tables (e.g., `kyc_documents`, `payment_requests`, `webhooks`, `audit_logs`) will be introduced via TypeORM migrations only when their phase starts.
* **Use SQL Server instead of switching databases right away:**  
  Leverages existing SQL Server knowledge so the learning focus stays on TypeORM, migrations, transactions, and row locking.
* **Pooled `Bank` account model:**  
  Instead of managing individual external user bank accounts in Phase 1, the e-wallet holds funds in a single pooled bank account under the platform's name and tracks each user's share in their `Wallet`. Fields like `account_number` and `iban` were omitted for now to keep the initial model simple.
* **Separate `Admin` and `User` entities:**  
  Keeps administrative accounts isolated from regular customer accounts. Admin roles (e.g., `SUPER_ADMIN`, `SUPPORT`) are deferred until a later phase.
* **No weak entities:**  
  Every entity (including `Wallet` and `Notification`) has its own independent primary key rather than a composite partial key, which simplifies TypeORM relations and REST API routing.
* **Unified `Transaction` table for all money flows:**  
  Using nullable `sender_wallet_id`, `receiver_wallet_id`, and `bank_id` lets one append-only table handle deposits (`bank → receiver`), withdrawals (`sender → bank`), and transfers (`sender → receiver`). Optional fields like `description` were removed to keep the initial schema minimal.

---

## Phase Update Log

* **Pre-Phase 1 (Design):** Finalized 6 core entities, columns, relationships, and draw.io ERD (`docs/erd/ewallet-erd.drawio`).
* *(Next: Add Use Cases & Business Rules)*
