# SahiDaam Firestore Security Specification

## 1. Data Invariants
- All user data lives strictly inside `/users/{userId}` where `userId == request.auth.uid`.
- Every write requires `isSignedIn()` AND `request.auth.token.email_verified == true`.
- PII (`email`, `photoURL`) resides strictly in `/users/{userId}` and is readable only by its owner (`isOwner(userId)`).
- Every `ownerId` / `uid` field must strictly match `request.auth.uid` on create and remain immutable on update.
- All timestamps (`createdAt`, `updatedAt`, `changedAt`) must equal `request.time`.
- Document IDs must match `^[a-zA-Z0-9_\\-]+$` and have length `<= 128`.
- Prices, quantities, and totals are bounded numeric values (`> 0` where required, `>= 0` for paid/change amounts, max `10000000`).
- Bill line items are stored in a subcollection (`/users/{userId}/bills/{billId}/items/{itemId}`) verified against parent ownership.

## 2. Dirty Dozen Malicious Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated read of `/users/u1/products/p1`.
2. Authenticated user `u2` reading `/users/u1` profile PII.
3. Creating a product with spoofed `ownerId: "victimUid"`.
4. Shadow field injection: adding `isAdmin: true` on `/users/u1` create.
5. Unverified email write (`email_verified: false`).
6. Creating a product with negative `pricePerUnit: -50`.
7. Creating a product with invalid unit `unit: "tons"`.
8. Poisoned ID path variable (`productId` with > 128 chars or invalid characters).
9. Client-forged timestamp (`createdAt: "2020-01-01"` instead of `request.time`).
10. Updating `createdAt` or `ownerId` on an existing product.
11. Modifying or overwriting an immutable `priceHistory` entry.
12. Cross-user list query against `/users/u1/bills` by `u2`.
