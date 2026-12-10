# <span style="color:#58A6FF;">E-Wallet — Technical Constraints & Edge Cases</span>

This document tracks non-functional engineering constraints, SQL Server pitfalls, concurrency edge cases, and NestJS runtime optimizations to be implemented across the project phases.

---

## <span style="color:#3FB950;">1. SQL Server & TypeORM Edge Cases</span>

### <span style="color:#F0883E;">Deadlocks on Mutual Transfers (Error 1205)</span>
* **Target Phase:** Phase 4 (P2P Transfers)
* **Problem:** If User A sends money to User B at the exact same millisecond User B sends money to User A, SQL Server will detect a deadlock and kill one transaction with Error `1205`.
* **Fix:** Always lock rows in a deterministic order (sort the two `wallet_id`s ascending and lock the smaller ID first), and implement retry logic for SQL Server Error `1205`.

### <span style="color:#F0883E;">Connection Pool Exhaustion & Leaked QueryRunners</span>
* **Target Phase:** Phase 3–4 (Transactions)
* **Problem:** Under heavy load, forgetting to release a manual TypeORM `QueryRunner` in a `finally` block drains the SQL Server connection pool and hangs the entire application.
* **Fix:** Wrap every manual transaction in `try / catch / finally { await queryRunner.release(); }` and tune the `extra.max` pool size in TypeORM config.

### <span style="color:#F0883E;">The N+1 Query Problem</span>
* **Target Phase:** Phase 10 (Performance & QA)
* **Problem:** Fetching 50 wallets and then looping to fetch each wallet's latest transactions fires 51 separate queries to SQL Server.
* **Fix:** Enable TypeORM query logging (`logging: ['query']`) during testing, identify duplicate queries, and replace them with `QueryBuilder` joins or batch `IN (...)` queries.

### <span style="color:#F0883E;">Full Table Scans on Transaction History</span>
* **Target Phase:** Phase 4 & Phase 10
* **Problem:** Querying a user's transactions sorted by date (`WHERE wallet_id = ? ORDER BY created_at DESC`) degrades severely once the table grows to hundreds of thousands of rows.
* **Fix:** Create composite indexes on `(sender_wallet_id, created_at DESC)` and `(receiver_wallet_id, created_at DESC)` and verify in SSMS Execution Plans that SQL Server uses an **Index Seek** instead of a Table/Index Scan.

### <span style="color:#F0883E;">Slow Deep Pagination (`OFFSET / FETCH`)</span>
* **Target Phase:** Phase 4 (Transaction History)
* **Problem:** Using `skip` and `take` in TypeORM forces SQL Server to scan and discard thousands of rows on deep pages (e.g., page 500 of a ledger).
* **Fix:** Replace offset pagination with **cursor-based (keyset) pagination** using the last seen `(created_at, id)`.

### <span style="color:#F0883E;">SQL Server Lock Escalation & Blocking</span>
* **Target Phase:** Phase 1 (DB Config) & Phase 3–4
* **Problem:** By default, SQL Server's `READ COMMITTED` isolation level blocks readers while a writer holds a lock (unlike PostgreSQL). Heavy reporting queries can block live transfers.
* **Fix:** Enable `READ_COMMITTED_SNAPSHOT ON` on the database, and use explicit locking hints (`UPDLOCK, ROWLOCK`) only on balance-updating queries.

### <span style="color:#F0883E;">Data Type Precision (`MONEY` vs `DECIMAL` / `BIGINT`)</span>
* **Target Phase:** Phase 1 (Schema & Migrations)
* **Problem:** SQL Server's `MONEY` type can lose precision during multiplication/division, and JavaScript `number` has floating-point rounding bugs.
* **Fix:** Store monetary values as `BIGINT` (in smallest currency units like piasters/cents) or `DECIMAL(19, 4)` and map them safely in TypeORM without floating-point arithmetic.

### <span style="color:#F0883E;">Production Schema Migrations</span>
* **Target Phase:** Phase 1 (Setup)
* **Problem:** Leaving TypeORM's `synchronize: true` enabled can drop columns and destroy production data.
* **Fix:** Permanently set `synchronize: false` and manage all schema changes through versioned TypeORM migrations.

---

## <span style="color:#3FB950;">2. E-Wallet & Concurrency Edge Cases</span>

### <span style="color:#F0883E;">Race Conditions (Double-Spending)</span>
* **Target Phase:** Phase 3–4
* **Problem:** Two simultaneous $100 transfer requests hitting a $100 balance at the exact same time can both pass the balance check and overdraw the wallet.
* **Fix:** Wrap the balance check and deduction in a single ACID transaction with a pessimistic write lock (`pessimistic_write` in TypeORM, which emits `UPDLOCK` in SQL Server).

### <span style="color:#F0883E;">Duplicate Requests (Idempotency)</span>
* **Target Phase:** Phase 3–4
* **Problem:** A user's network drops mid-transfer and the client retries the same `POST /transfers` request, accidentally double-charging the user.
* **Fix:** Require an `Idempotency-Key` header on all money-moving endpoints, store the key + response in Redis or a unique-indexed SQL Server table, and return the cached response on retries.

### <span style="color:#F0883E;">Ledger Integrity</span>
* **Target Phase:** Later Phase (Upgrade)
* **Problem:** Updating a `balance` column directly makes it hard to audit or reconcile where money went if a bug occurs.
* **Fix:** Introduce an append-only double-entry ledger table (every transfer writes a debit row and a credit row that sum to zero) alongside the wallet balance.

---

## <span style="color:#3FB950;">3. NestJS & Node.js Runtime Edge Cases</span>

### <span style="color:#F0883E;">Event Loop Blocking</span>
* **Target Phase:** Phase 7 (Background Jobs)
* **Problem:** Running CPU-heavy or slow tasks (generating PDF statements, heavy hashing, large CSV exports, sending emails) inside an HTTP controller blocks V8 for all other concurrent users.
* **Fix:** Offload heavy or slow jobs (PDFs, emails, notifications, webhooks) to **BullMQ (Redis)** background workers.

### <span style="color:#F0883E;">Garbage Collection Pressure (`Scope.REQUEST`)</span>
* **Target Phase:** Phase 1 (Architecture)
* **Problem:** Marking a service as `Scope.REQUEST` forces NestJS to recreate the entire dependency tree on every HTTP request, hurting throughput and increasing GC pauses.
* **Fix:** Keep all services singleton (default scope) and use `nestjs-cls` (`AsyncLocalStorage`) for request-scoped context like user IDs or correlation IDs.

### <span style="color:#F0883E;">HTTP & Validation Bottlenecks</span>
* **Target Phase:** Phase 10 (Benchmarking)
* **Problem:** Default `ExpressAdapter` + `class-validator` adds measurable CPU overhead under high traffic.
* **Fix:** Benchmark the transfer endpoint with `k6` or `Autocannon`, then test switching to a faster adapter (e.g., Fastify / NestJS native Node adapter) and record before/after throughput and p95 latency metrics.
