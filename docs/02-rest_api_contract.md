# <span style="color:#58A6FF;">E-Wallet — REST API Contract (Phases 2–4)</span>

This document defines the HTTP endpoints, request/response payloads, authentication rules, pagination format, and error codes for **Phases 2 through 4** of the E-Wallet backend.

> **Lean Scope Note:** Refresh Tokens, Logout, and `Idempotency-Key` headers are intentionally **deferred** to later phases to keep Phases 1–4 focused on core NestJS, TypeORM, ACID transactions, and SQL Server locking.

---

## <span style="color:#3FB950;">Global API Conventions</span>

* **Base URL Prefix:** `/api/v1`
* **Content-Type:** `application/json`
* **Primary Keys (`id`):** `UUID` (`uniqueidentifier` in SQL Server)
* **Money Format:** Stored as `DECIMAL(19, 4)` in SQL Server; transmitted as **decimal strings** in JSON (e.g., `"150.50"`) to avoid JavaScript floating-point precision bugs.
* **Dates & Timezones:** Always **UTC**, formatted as ISO-8601 strings (e.g., `"2026-12-10T01:30:00.000Z"`).
* **Authentication:** Single JWT Access Token passed via the `Authorization` header:
  ```http
  Authorization: Bearer <access_token>
  ```

### <span style="color:#F0883E;">Standard Error Response Envelope</span>
All `4xx` and `5xx` responses follow one consistent JSON structure:

```json
{
  "statusCode": 400,
  "code": "INSUFFICIENT_BALANCE",
  "message": "Your wallet balance is too low for this transaction.",
  "timestamp": "2026-12-10T01:30:00.000Z",
  "path": "/api/v1/transfers"
}
```

### <span style="color:#F0883E;">Cursor Pagination Envelope</span>
List endpoints return `{ data, meta }` using Base64-encoded `(created_at, id)` cursors:
* **Query Params:** `limit` (optional, default `20`, max `100`), `cursor` (optional, Base64 string).
* **Response Meta:**
  ```json
  {
    "data": [],
    "meta": {
      "nextCursor": "MjAyNi0xMi0xMFQwMTowMDowMFp8NTUwZTg0MDA=",
      "hasMore": true
    }
  }
  ```

---

## <span style="color:#3FB950;">Phase 2 — Authentication & Onboarding</span>

### <span style="color:#F0883E;">1. Register Account</span>
* **Endpoint:** `POST /api/v1/auth/register`
* **Auth:** Public
* **Description:** Creates a new `User` and automatically provisions a default `Wallet` (`balance: "0.00"`, `currency: "EGP"`) inside a single ACID transaction.

**Request Body:**
```json
{
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "email": "ahmed@example.com",
  "phone": "+201012345678",
  "password": "StrongPassword123!",
  "address": "6th of October City, Giza",
  "dateOfBirth": "2000-05-15"
}
```
*(Note: `address` and `dateOfBirth` are optional.)*

**Response (`201 Created`):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "Ahmed",
    "lastName": "Hassan",
    "email": "ahmed@example.com",
    "phone": "+201012345678",
    "isVerified": false,
    "status": "ACTIVE",
    "createdAt": "2026-12-10T01:30:00.000Z"
  },
  "wallet": {
    "id": "8f14e45f-ea9c-4c3a-9e2b-123456789abc",
    "balance": "0.00",
    "currency": "EGP",
    "status": "ACTIVE"
  }
}
```

**Error Codes:** `400 VALIDATION_ERROR`, `409 EMAIL_OR_PHONE_EXISTS`

---

### <span style="color:#F0883E;">2. Login</span>
* **Endpoint:** `POST /api/v1/auth/login`
* **Auth:** Public

**Request Body:**
```json
{
  "email": "ahmed@example.com",
  "password": "StrongPassword123!"
}
```

**Response (`200 OK`):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "Ahmed",
    "lastName": "Hassan",
    "email": "ahmed@example.com",
    "status": "ACTIVE"
  }
}
```

**Error Codes:** `401 INVALID_CREDENTIALS`, `403 ACCOUNT_SUSPENDED_OR_CLOSED`

---

## <span style="color:#3FB950;">Phase 3 — Wallet Core (Pooled Bank Model)</span>

### <span style="color:#F0883E;">3. View My Wallet</span>
* **Endpoint:** `GET /api/v1/wallets/me`
* **Auth:** `Bearer <access_token>`

**Response (`200 OK`):**
```json
{
  "id": "8f14e45f-ea9c-4c3a-9e2b-123456789abc",
  "balance": "1250.00",
  "currency": "EGP",
  "status": "ACTIVE",
  "updatedAt": "2026-12-10T01:35:00.000Z"
}
```

**Error Codes:** `401 UNAUTHORIZED`, `404 WALLET_NOT_FOUND`

---

### <span style="color:#F0883E;">4. Deposit Money (Bank → Wallet)</span>
* **Endpoint:** `POST /api/v1/wallets/deposit`
* **Auth:** `Bearer <access_token>`

**Request Body:**
```json
{
  "bankId": "3c9e6679-7425-40de-944b-e07fc1f90ae7",
  "amount": "500.00"
}
```

**Response (`201 Created`):**
```json
{
  "transaction": {
    "id": "a1b2c3d4-1111-2222-3333-444455556666",
    "referenceCode": "TXN-20261210-9F8A7B",
    "type": "DEPOSIT",
    "status": "COMPLETED",
    "amount": "500.00",
    "currency": "EGP",
    "bankId": "3c9e6679-7425-40de-944b-e07fc1f90ae7",
    "createdAt": "2026-12-10T01:40:00.000Z"
  },
  "walletBalance": "1750.00"
}
```

**Error Codes:** `400 INVALID_AMOUNT`, `400 BANK_INACTIVE_OR_CURRENCY_MISMATCH`, `403 WALLET_FROZEN_OR_CLOSED`, `404 BANK_NOT_FOUND`

---

### <span style="color:#F0883E;">5. Withdraw Money (Wallet → Bank)</span>
* **Endpoint:** `POST /api/v1/wallets/withdraw`
* **Auth:** `Bearer <access_token>`

**Request Body:**
```json
{
  "bankId": "3c9e6679-7425-40de-944b-e07fc1f90ae7",
  "amount": "200.00"
}
```

**Response (`201 Created`):**
```json
{
  "transaction": {
    "id": "b2c3d4e5-1111-2222-3333-444455556666",
    "referenceCode": "TXN-20261210-4C3D2E",
    "type": "WITHDRAWAL",
    "status": "COMPLETED",
    "amount": "200.00",
    "currency": "EGP",
    "bankId": "3c9e6679-7425-40de-944b-e07fc1f90ae7",
    "createdAt": "2026-12-10T01:42:00.000Z"
  },
  "walletBalance": "1550.00"
}
```

**Error Codes:** `400 INVALID_AMOUNT`, `400 INSUFFICIENT_BALANCE`, `400 BANK_INACTIVE_OR_CURRENCY_MISMATCH`, `403 WALLET_FROZEN_OR_CLOSED`

---

## <span style="color:#3FB950;">Phase 4 — P2P Transfers, History & Notifications</span>

### <span style="color:#F0883E;">6. Transfer Money (Wallet → Wallet)</span>
* **Endpoint:** `POST /api/v1/transfers`
* **Auth:** `Bearer <access_token>`
* **Concurrency Rule:** Locks `[sender_wallet_id, receiver_wallet_id]` in ascending order (`UPDLOCK, ROWLOCK`) with retry logic for SQL Server Error `1205`.

**Request Body:**
```json
{
  "receiverIdentifier": "sara@example.com",
  "amount": "150.50"
}
```
*(Note: `receiverIdentifier` accepts the receiver's `email` or `phone`.)*

**Response (`201 Created`):**
```json
{
  "transaction": {
    "id": "c3d4e5f6-1111-2222-3333-444455556666",
    "referenceCode": "TXN-20261210-7A6B5C",
    "type": "TRANSFER",
    "status": "COMPLETED",
    "amount": "150.50",
    "currency": "EGP",
    "senderWalletId": "8f14e45f-ea9c-4c3a-9e2b-123456789abc",
    "receiverWalletId": "9a25f56e-fb0d-4d4b-8f3c-987654321def",
    "createdAt": "2026-12-10T01:45:00.000Z"
  },
  "walletBalance": "1399.50"
}
```

**Error Codes:** `400 INVALID_AMOUNT`, `400 SELF_TRANSFER_NOT_ALLOWED`, `400 INSUFFICIENT_BALANCE`, `400 CURRENCY_MISMATCH`, `403 WALLET_FROZEN_OR_CLOSED`, `404 RECEIVER_NOT_FOUND`

---

### <span style="color:#F0883E;">7. View Transaction History (Cursor Paginated)</span>
* **Endpoint:** `GET /api/v1/transactions`
* **Auth:** `Bearer <access_token>`
* **Query Parameters:**
  * `limit` — Optional integer (`default: 20`, `max: 100`)
  * `cursor` — Optional Base64 cursor from previous response
  * `type` — Optional (`DEPOSIT`, `WITHDRAWAL`, `TRANSFER`, `REVERSAL`)
  * `status` — Optional (`PENDING`, `COMPLETED`, `FAILED`, `REVERSED`)

**Response (`200 OK`):**
```json
{
  "data": [
    {
      "id": "c3d4e5f6-1111-2222-3333-444455556666",
      "referenceCode": "TXN-20261210-7A6B5C",
      "type": "TRANSFER",
      "direction": "OUTGOING",
      "status": "COMPLETED",
      "amount": "150.50",
      "currency": "EGP",
      "createdAt": "2026-12-10T01:45:00.000Z"
    }
  ],
  "meta": {
    "nextCursor": "MjAyNi0xMi0xMFQwMTo0NTowMC4wMDBafGMzZDRlNWY2",
    "hasMore": true
  }
}
```

**Error Codes:** `400 INVALID_CURSOR_OR_LIMIT`, `401 UNAUTHORIZED`

---

### <span style="color:#F0883E;">8. View Single Transaction Receipt</span>
* **Endpoint:** `GET /api/v1/transactions/:referenceCode`
* **Auth:** `Bearer <access_token>`

**Response (`200 OK`):**
```json
{
  "id": "c3d4e5f6-1111-2222-3333-444455556666",
  "referenceCode": "TXN-20261210-7A6B5C",
  "type": "TRANSFER",
  "status": "COMPLETED",
  "amount": "150.50",
  "currency": "EGP",
  "senderWalletId": "8f14e45f-ea9c-4c3a-9e2b-123456789abc",
  "receiverWalletId": "9a25f56e-fb0d-4d4b-8f3c-987654321def",
  "bankId": null,
  "createdAt": "2026-12-10T01:45:00.000Z"
}
```

**Error Codes:** `401 UNAUTHORIZED`, `404 TRANSACTION_NOT_FOUND`

---

### <span style="color:#F0883E;">9. View Notifications</span>
* **Endpoint:** `GET /api/v1/notifications`
* **Auth:** `Bearer <access_token>`
* **Query Parameters:** `unreadOnly` (optional boolean, default `false`), `limit` (default `20`, max `100`), `cursor` (optional)

**Response (`200 OK`):**
```json
{
  "data": [
    {
      "id": "d4e5f6a7-1111-2222-3333-444455556666",
      "transactionId": "c3d4e5f6-1111-2222-3333-444455556666",
      "type": "TRANSFER_ALERT",
      "channel": "IN_APP",
      "title": "Transfer Sent",
      "message": "You sent 150.50 EGP to sara@example.com.",
      "isRead": false,
      "createdAt": "2026-12-10T01:45:01.000Z"
    }
  ],
  "meta": {
    "nextCursor": null,
    "hasMore": false
  }
}
```

---

### <span style="color:#F0883E;">10. Mark Notification(s) as Read</span>
* **Single Notification:** `PATCH /api/v1/notifications/:id/read`
* **All Notifications:** `PATCH /api/v1/notifications/read-all`
* **Auth:** `Bearer <access_token>`

**Response (`200 OK`):**
```json
{
  "updatedCount": 1
}
```

**Error Codes:** `401 UNAUTHORIZED`, `404 NOTIFICATION_NOT_FOUND`