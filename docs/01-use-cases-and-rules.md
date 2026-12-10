# <span style="color:#58A6FF;">E-Wallet — Use Cases & Business Rules (Phases 2–4)</span>

This document defines the functional requirements, main flows, and business rules for **Phases 2 through 4** of the E-Wallet backend (`User`, `Wallet`, `Transaction`, `Bank`, and `Notification`).

---

## <span style="color:#3FB950;">Phase 2 — Authentication & Onboarding</span>

### <span style="color:#F0883E;">UC-01: Register Account</span>
* **Actor:** Unauthenticated User
* **Preconditions:** Email and phone number are not already registered.
* **Main Flow:**
  1. User submits `first_name`, `last_name`, `email`, `phone`, `password`, and optional `address` / `date_of_birth`.
  2. System hashes the password (bcrypt/argon2) and creates a `User` row (`status = ACTIVE`, `is_verified = false`).
  3. Inside the **same database transaction**, the system automatically creates a default `Wallet` for the user (`balance = 0.00`, `currency = EGP`, `status = ACTIVE`).
  4. System creates an `OTP` `Notification` for verification.
  5. System returns `201 Created` with user summary and wallet ID (never `password_hash`).
* **Business Rules & Edge Cases:**
  * Duplicate `email` or `phone` returns `409 Conflict`.
  * Password must meet minimum strength rules (e.g., 8+ characters).
  * If wallet creation fails, the user creation must roll back (atomic onboarding).

### <span style="color:#F0883E;">UC-02: Login</span>
* **Actor:** Registered User
* **Preconditions:** User account exists and `status = ACTIVE`.
* **Main Flow:**
  1. User submits `email` (or `phone`) and `password`.
  2. System verifies the password against `password_hash`.
  3. System issues a short-lived JWT Access Token and a Refresh Token.
* **Business Rules & Edge Cases:**
  * Invalid credentials return a generic `401 Unauthorized` (do not reveal whether email or password was wrong).
  * `SUSPENDED` or `CLOSED` accounts are rejected with `403 Forbidden`.

### <span style="color:#F0883E;">UC-03: Refresh Access Token</span>
* **Actor:** Authenticated User (with valid Refresh Token)
* **Main Flow:**
  1. Client sends a valid Refresh Token.
  2. System validates token signature, expiration, and revocation status.
  3. System rotates and returns a new Access Token (and Refresh Token).
* **Business Rules & Edge Cases:**
  * Expired, revoked, or malformed refresh tokens return `401 Unauthorized`.

### <span style="color:#F0883E;">UC-04: Logout</span>
* **Actor:** Authenticated User
* **Main Flow:**
  1. User sends logout request.
  2. System revokes/invalidates the active Refresh Token so it cannot be reused.
  3. System returns `200 OK` / `204 No Content`.

---

## <span style="color:#3FB950;">Phase 3 — Wallet Core (Pooled Bank Model)</span>

### <span style="color:#F0883E;">UC-05: View Wallet Balance</span>
* **Actor:** Authenticated User
* **Preconditions:** User owns an existing `Wallet`.
* **Main Flow:**
  1. User requests their wallet details.
  2. System returns `id`, `balance`, `currency`, `status`, and `updated_at`.
* **Business Rules & Edge Cases:**
  * Users can only view their own wallet (`user_id === req.user.id`).

### <span style="color:#F0883E;">UC-06: Deposit Money (Via Pooled Bank)</span>
* **Actor:** Authenticated User
* **Preconditions:** User's `Wallet` is `ACTIVE`; target pooled `Bank` account is `is_active = true` and matches the wallet currency.
* **Main Flow:**
  1. User submits `amount`, `bank_id`, and an `Idempotency-Key` header.
  2. System checks if `Idempotency-Key` was already processed; if so, returns the cached response.
  3. Inside an ACID transaction, the system acquires pessimistic write locks (`UPDLOCK, ROWLOCK`) on the user's `Wallet` and the pooled `Bank` row.
  4. System adds `amount` to `Wallet.balance` and adds `amount` to `Bank.balance`.
  5. System inserts an append-only `Transaction` row (`type = DEPOSIT`, `status = COMPLETED`, `sender_wallet_id = NULL`, `receiver_wallet_id = wallet.id`, `bank_id = bank.id`, unique `reference_code`).
  6. System creates a `DEPOSIT_ALERT` `Notification` for the user.
  7. System commits the transaction and releases the `QueryRunner` in a `finally` block.
* **Business Rules & Edge Cases:**
  * `amount` must be strictly `> 0`.
  * `FROZEN` or `CLOSED` wallets cannot receive deposits (`403 Forbidden`).
  * Inactive or mismatched-currency bank accounts return `400 Bad Request`.

### <span style="color:#F0883E;">UC-07: Withdraw Money (Via Pooled Bank)</span>
* **Actor:** Authenticated User
* **Preconditions:** User's `Wallet` is `ACTIVE`; pooled `Bank` account is `is_active = true` and has sufficient pooled funds.
* **Main Flow:**
  1. User submits `amount`, `bank_id`, and an `Idempotency-Key` header.
  2. System checks `Idempotency-Key` for duplicates.
  3. Inside an ACID transaction, the system locks the user's `Wallet` and pooled `Bank` row (`UPDLOCK, ROWLOCK`).
  4. System verifies `Wallet.balance >= amount` and `Bank.balance >= amount`.
  5. System deducts `amount` from `Wallet.balance` and deducts `amount` from `Bank.balance`.
  6. System inserts a `Transaction` row (`type = WITHDRAWAL`, `status = COMPLETED`, `sender_wallet_id = wallet.id`, `receiver_wallet_id = NULL`, `bank_id = bank.id`).
  7. System commits and releases the `QueryRunner`.
* **Business Rules & Edge Cases:**
  * `amount` must be `> 0`.
  * Insufficient wallet balance returns `400 Bad Request` (balance must never go negative).
  * `FROZEN` or `CLOSED` wallets cannot withdraw (`403 Forbidden`).

---

## <span style="color:#3FB950;">Phase 4 — P2P Transfers, History & Notifications</span>

### <span style="color:#F0883E;">UC-08: Transfer Money (Wallet-to-Wallet)</span>
* **Actor:** Authenticated User (Sender)
* **Preconditions:** Both sender and receiver wallets are `ACTIVE` and share the same `currency`.
* **Main Flow:**
  1. Sender submits receiver identifier (`email` or `phone`), `amount`, and `Idempotency-Key` header.
  2. System checks `Idempotency-Key` to prevent duplicate transfers on network retries.
  3. System resolves the receiver's `Wallet` and verifies `sender_wallet.id !== receiver_wallet.id`.
  4. Inside an ACID transaction, the system **sorts the two wallet IDs in ascending order** and locks the smaller `id` first (`UPDLOCK, ROWLOCK`) to prevent SQL Server deadlocks (Error 1205).
  5. System checks `sender_wallet.balance >= amount`.
  6. System deducts `amount` from sender's `Wallet` and adds `amount` to receiver's `Wallet`. (`Bank.balance` is untouched because funds stay inside the pooled ecosystem.)
  7. System inserts a `Transaction` row (`type = TRANSFER`, `status = COMPLETED`, `sender_wallet_id`, `receiver_wallet_id`, `bank_id = NULL`).
  8. System creates `TRANSFER_ALERT` notifications for both sender and receiver.
  9. System commits and releases the `QueryRunner` in `finally`.
* **Business Rules & Edge Cases:**
  * Cannot transfer to yourself (`400 Bad Request`).
  * `amount` must be `> 0`.
  * Insufficient balance returns `400 Bad Request`.
  * Currency mismatch returns `400 Bad Request`.
  * Automatic retry logic handles transient SQL Server Error `1205` (deadlock victim).

### <span style="color:#F0883E;">UC-09: View Transaction History & Receipt</span>
* **Actor:** Authenticated User
* **Main Flow:**
  1. User requests transaction history with optional filters (`type`, `status`, date range) and cursor (`created_at`, `id`).
  2. System queries transactions where `sender_wallet_id = wallet.id` OR `receiver_wallet_id = wallet.id`, ordered by `created_at DESC, id DESC`.
  3. User can also fetch a single transaction receipt by `reference_code` or `id`.
* **Business Rules & Edge Cases:**
  * Uses **cursor-based (keyset) pagination** instead of `OFFSET / FETCH` for fast deep paging.
  * Users cannot view transactions belonging to other users (`403 Forbidden` / `404 Not Found`).

### <span style="color:#F0883E;">UC-10: View & Mark Notifications as Read</span>
* **Actor:** Authenticated User
* **Main Flow:**
  1. User fetches their notifications (optionally filtered by `is_read = false`), ordered newest first.
  2. User marks a single notification (or all notifications) as read (`is_read = true`).
* **Business Rules & Edge Cases:**
  * Users can only read or update their own notifications (`user_id === req.user.id`).
