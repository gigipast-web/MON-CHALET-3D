# Security Specification — MON CHALET 3D

## 1. Data Invariants
1. **PII Isolation**: `/users/{userId}` holds email, phone, country, and city. Only `request.auth.uid == userId` can read (`get`) or write (`create`, `update`) their own document. Collection listing (`allow list`) on `/users` is strictly disabled (`false`).
2. **Master Gate Ownership**: `/users/{userId}/projects/{projectId}` and `/users/{userId}/messages/{messageId}` belong strictly to `{userId}` (`ownerId == userId == request.auth.uid`). Single-document operations verify that the parent `/users/{userId}` document exists and matches `uid == request.auth.uid`.
3. **Verified Identity**: All create, update, and delete operations require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: `uid`, `ownerId`, `id`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Strict Schema & Bounds**: Every string has `.size()` bounds, `openings` is capped at `<= 24`, `steps` is capped at `<= 13`, and shadow/ghost fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield `PERMISSION_DENIED`)
1. **Unauthenticated read on `/users/uid1`**: `auth = null` -> `get(/users/uid1)`.
2. **Cross-user PII read on `/users/uid2`**: `auth = uid1` -> `get(/users/uid2)`.
3. **Blanket list scraping on `/users`**: `auth = uid1` -> `list(/users)`.
4. **Ghost field injection on profile create**: `/users/uid1` with extra `{ isAdmin: true }`.
5. **Unverified email write**: `auth = { uid: 'uid1', token: { email_verified: false } }` -> `create(/users/uid1)`.
6. **Client-forged timestamp**: `/users/uid1` with `createdAt: new Date('2020-01-01')` instead of `serverTimestamp()`.
7. **ID poisoning**: `/users/uid1/projects/${'a'.repeat(300)}` -> rejected by `isValidId()`.
8. **Orphaned project write**: `create(/users/uid1/projects/p1)` when `/users/uid1` does not exist.
9. **Identity spoofing**: `create(/users/uid1/projects/p1)` with `ownerId: 'uid2'`.
10. **Immutable ownerId hijack on update**: `update(/users/uid1/projects/p1)` changing `ownerId` or `createdAt`.
11. **Oversized array / Denial of Wallet**: `create(/users/uid1/projects/p1)` with 50 `openings` or 40 `steps`.
12. **Cross-user list query**: `auth = uid1` -> `list(/users/uid2/projects)`.
