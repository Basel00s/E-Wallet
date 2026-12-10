Technical Constraints & Edge Cases

This document tracks the non-functional requirements, database edge cases, concurrency pitfalls, and Node.js/NestJS runtime bottlenecks to solve as the E-Wallet evolves from Phase 1 to Phase 10.

1. SQL Server & TypeORM Edge Cases

Deadlocks on Mutual Transfers (Error 1205)

Problem: If User A sends money to User B at the exact same millisecond User B sends money to User A, SQL Server will detect a deadlock and kill one transaction (Error 1205).

Fix: Always lock rows in a deterministic order (sort the two wallet_ids ascending and lock the smaller ID first), and add retry logic for SQL Server error 1205.

Target Phase: Phase 4 (Transfers)

Connection Pool Exhaustion & Leaked QueryRunners

Problem: Under heavy load, forgetting to release a manual TypeORM QueryRunner in a finally block drains the SQL Server connection pool and hangs the entire application.

Fix: Wrap every manual transaction in try / catch / finally { await queryRunner.release(); } and tune the extra.max pool size in TypeORM.

Target Phase: Phase 3 (Wallet Core)

The N+1 Query Problem

Problem: Fetching 50 wallets and then looping to fetch each wallet's latest transactions fires 51 separate queries to SQL Server.

Fix: Enable TypeORM query logging (logging: ['query']) during testing, spot duplicate queries, and replace them with QueryBuilder joins or batch IN (...) queries.

Target Phase: Phase 4 & Phase 10 (Optimization)

Full Table Scans on Transaction History

Problem: Querying a user's transactions sorted by date (WHERE wallet_id = ? ORDER BY created_at DESC) becomes painfully slow once the table hits hundreds of thousands of rows.

Fix: Create a composite index on (wallet_id, created_at DESC) and verify with SQL Server's Execution Plan (in SSMS) that it uses an Index Seek instead of a Table/Index Scan.

Target Phase: Phase 4 (History) & Phase 10 (Verification)

Slow Deep Pagination (OFFSET / FETCH)

Problem: Using skip and take in TypeORM forces SQL Server to read and discard thousands of rows on later pages (e.g., page 500 of a ledger).

Fix: Replace offset pagination with cursor-based (keyset) pagination using the last seen (created_at, id).

Target Phase: Phase 4 (History)

SQL Server Lock Escalation & Blocking

Problem: By default, SQL Server's READ COMMITTED isolation level blocks readers while a writer holds a lock (unlike PostgreSQL). Heavy reporting queries can block live transfers.

Fix: Enable READ_COMMITTED_SNAPSHOT ON on the database, and use explicit locking hints (UPDLOCK, ROWLOCK) only on balance-updating queries.

Target Phase: Phase 1 (DB Setup) & Phase 3 (Wallet Core)

Data Type Precision (MONEY vs DECIMAL / BIGINT)

Problem: SQL Server's MONEY type can lose precision during multiplication/division, and JavaScript's number has floating-point bugs.

Fix: Store balances as BIGINT (in smallest currency units like cents/piasters) or DECIMAL(19, 4) and map them safely in TypeORM without casting to JS Number.

Target Phase: Phase 1 (Schema & Entities)

Production Schema Migrations

Problem: Leaving TypeORM's synchronize: true on will drop columns and destroy data.

Fix: Disable synchronize in all environments and manage all schema changes with versioned TypeORM migrations.

Target Phase: Phase 1 (Setup)

2. E-Wallet & Concurrency Edge Cases

Race Conditions (Double-Spending)

Problem: Two simultaneous $100 transfer requests hitting a $100 balance at the exact same time.

Fix: Wrap the balance check and deduction in a single ACID transaction with a pessimistic write lock (pessimistic_write in TypeORM, which uses UPDLOCK in SQL Server).

Target Phase: Phase 3 (Wallet Core)

Duplicate Requests (Idempotency)

Problem: A user's connection drops mid-transfer and the client retries the same POST /transfer request.

Fix: Require an Idempotency-Key header, store the key + response in Redis or a unique-indexed SQL Server table, and return the cached result on retries.

Target Phase: Phase 3 (Wallet Core)

Ledger Integrity

Problem: Updating a balance column directly makes it impossible to audit where money went if a bug occurs.

Fix: Use an append-only double-entry ledger table (every transfer inserts a debit row and a credit row that sum to zero) alongside the wallet balance.

Target Phase: Phase 3–4 (or Ledger Upgrade)

3. NestJS & Node.js Runtime Edge Cases

Event Loop Blocking

Problem: Running CPU-heavy tasks (generating PDF statements, hashing, large CSV exports) inside an HTTP controller freezes V8 for all other users.

Fix: Offload heavy or slow jobs (PDFs, emails, webhooks) to BullMQ (Redis) background workers.

Target Phase: Phase 7 (Background Jobs)

Garbage Collection Pressure (Scope.REQUEST)

Problem: Marking a service as Scope.REQUEST forces NestJS to recreate the entire dependency tree on every HTTP request.

Fix: Keep all services singleton and use nestjs-cls (AsyncLocalStorage) for request-scoped data like user IDs or correlation IDs.

Target Phase: Phase 1–2 (Architecture)

HTTP & Validation Bottlenecks

Problem: Default ExpressAdapter + class-validator adds measurable CPU overhead under high traffic.

Fix: Benchmark the transfer endpoint with k6 or Autocannon, then switch to NestJS's native NodeAdapter (and optionally a faster validator) and record the before/after throughput and p95 latency.

Target Phase: Phase 10 (Quality & Benchmarking)